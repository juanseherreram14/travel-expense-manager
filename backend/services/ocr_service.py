import base64
import json
import re
from datetime import datetime, timezone
from pathlib import Path

import requests
from PyPDF2 import PdfReader
from flask import current_app


PROMPT = """
Extract invoice data from the provided receipt or invoice.
Support different invoice layouts, especially Ecuadorian electronic invoices.
When the text includes both issuer/supplier and buyer/customer, return the issuer/supplier as supplier_name.
Return only valid JSON with these fields:
supplier_name, invoice_number, invoice_date, subtotal_amount, tax_amount, total_amount, currency, category_name, ocr_raw_text, ocr_confidence.
Use ISO date format YYYY-MM-DD for invoice_date.
If a value is missing, use null.
""".strip()

TEXT_BASED_FILE_TYPES = {"pdf", "txt", "csv", "json", "xml", "html"}
IMAGE_FILE_TYPES = {"png", "jpg", "webp", "bmp", "tiff"}
ECUADOR_TOTAL_LABELS = ["VALOR TOTAL", "IMPORTE TOTAL", "MONTO TOTAL", "TOTAL A PAGAR"]
ECUADOR_SUBTOTAL_LABELS = [
    "SUBTOTAL SIN IMPUESTOS",
    "SUBTOTAL 15%",
    "SUBTOTAL 14%",
    "SUBTOTAL 13%",
    "SUBTOTAL 12%",
    "SUBTOTAL 0%",
    "SUBTOTAL",
]
ECUADOR_TAX_LABELS = [
    "IVA 15%",
    "IVA 14%",
    "IVA 13%",
    "IVA 12%",
    "IVA",
    "TAX",
    "VAT",
]
IGNORED_SUPPLIER_PREFIXES = (
    "MATRIZ",
    "SUCURSAL",
    "CONTRIBUYENTE",
    "OBLIGADO",
    "AMBIENTE",
    "EMISIÓN",
    "CLAVE DE ACCESO",
    "FACTURA",
    "RUC",
    "NÚMERO DE AUTORIZACIÓN",
    "RAZÓN SOCIAL / NOMBRES Y APELLIDOS",
    "DIRECCIÓN",
    "INFORMACIÓN ADICIONAL",
    "FORMA DE PAGO",
)


def extract_invoice_data(file_path, file_type):
    """
    Try real AI-assisted extraction when an API key is configured.
    Fall back to deterministic parsing so the demo remains usable offline.
    """
    file_path = Path(file_path)
    extracted_text = _extract_document_text(file_path, file_type)
    heuristic_data = (
        _extract_text_fields(extracted_text, file_path)
        if extracted_text
        else _fallback_extraction(file_path)
    )

    api_key = current_app.config.get("OPENAI_API_KEY")
    if api_key:
        try:
            ai_data = _extract_with_openai(file_path, file_type, api_key, extracted_text)
            merged = _merge_extractions(heuristic_data, ai_data, prefer_ai=not extracted_text)
            return _normalize_extraction(merged, fallback_path=file_path)
        except Exception as exc:  # pragma: no cover - network-dependent branch
            heuristic_data["extraction_status"] = heuristic_data.get("extraction_status", "parsed_text")
            heuristic_data["ocr_raw_text"] = (
                heuristic_data.get("ocr_raw_text") or ""
            )[:3500] + f"\n\nAI extraction failed: {exc}"
            return _normalize_extraction(heuristic_data, fallback_path=file_path)
    return _normalize_extraction(heuristic_data, fallback_path=file_path)


def _extract_with_openai(file_path, file_type, api_key, extracted_text=""):
    url = f"{current_app.config['OPENAI_BASE_URL'].rstrip('/')}/responses"
    model = current_app.config["OPENAI_MODEL"]
    file_path = Path(file_path)

    content = [{"type": "input_text", "text": PROMPT}]

    if file_type in TEXT_BASED_FILE_TYPES:
        if extracted_text:
            content.append(
                {
                    "type": "input_text",
                    "text": f"Document text content:\n{extracted_text[:12000]}",
                }
            )
        else:
            content.append(
                {
                    "type": "input_text",
                    "text": f"Filename: {file_path.name}. No embedded document text could be extracted.",
                }
            )
    elif file_type in IMAGE_FILE_TYPES:
        mime_type = _image_mime_type(file_type)
        image_b64 = base64.b64encode(file_path.read_bytes()).decode("utf-8")
        content.append(
            {
                "type": "input_image",
                "image_url": f"data:{mime_type};base64,{image_b64}",
            }
        )
    else:
        content.append(
            {
                "type": "input_text",
                "text": f"Unsupported rich preview type for {file_path.name}. Use any metadata available.",
            }
        )

    response = requests.post(
        url,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        json={
            "model": model,
            "input": [{"role": "user", "content": content}],
        },
        timeout=60,
    )
    response.raise_for_status()
    payload = response.json()

    raw_text = _response_output_text(payload)
    parsed = _extract_json_object(raw_text)
    parsed["ocr_raw_text"] = parsed.get("ocr_raw_text") or extracted_text or raw_text
    parsed["ocr_confidence"] = _to_float(parsed.get("ocr_confidence"), default=0.88)
    parsed["extraction_status"] = "success"
    return _normalize_extraction(parsed, fallback_path=file_path)


def _extract_pdf_text(file_path):
    try:
        reader = PdfReader(str(file_path))
        pages = []
        for page in reader.pages[:3]:
            text = page.extract_text() or ""
            if text.strip():
                pages.append(text)
        return "\n".join(pages).strip()
    except Exception:
        return ""


def _extract_document_text(file_path, file_type):
    if file_type == "pdf":
        return _extract_pdf_text(file_path)
    if file_type in {"txt", "csv", "json", "xml", "html"}:
        return _extract_plain_text(file_path)
    return ""


def _extract_plain_text(file_path):
    raw_bytes = Path(file_path).read_bytes()
    for encoding in ("utf-8", "latin-1"):
        try:
            return raw_bytes.decode(encoding).strip()
        except UnicodeDecodeError:
            continue
    return raw_bytes.decode("utf-8", errors="ignore").strip()


def _extract_text_fields(text, file_path):
    supplier_name = _extract_supplier_name(text)
    invoice_number = _extract_invoice_number(text)
    invoice_date = _extract_date(text)
    subtotal_amount = _extract_amount_by_labels(text, ECUADOR_SUBTOTAL_LABELS)
    tax_amount = _extract_amount_by_labels(text, ECUADOR_TAX_LABELS)
    total_amount = _extract_amount_by_labels(text, ECUADOR_TOTAL_LABELS)
    category_name = _guess_category(text)
    confidence = _estimate_text_confidence(
        supplier_name=supplier_name,
        invoice_number=invoice_number,
        invoice_date=invoice_date,
        subtotal_amount=subtotal_amount,
        tax_amount=tax_amount,
        total_amount=total_amount,
    )

    return {
        "supplier_name": supplier_name,
        "invoice_number": invoice_number,
        "invoice_date": invoice_date,
        "subtotal_amount": subtotal_amount,
        "tax_amount": tax_amount,
        "total_amount": total_amount,
        "currency": _detect_currency(text),
        "category_name": category_name,
        "ocr_raw_text": text[:5000],
        "ocr_confidence": confidence,
        "extraction_status": "parsed_text",
    }


def _response_output_text(payload):
    if payload.get("output_text"):
        return payload["output_text"]
    collected = []
    for item in payload.get("output", []):
        for content in item.get("content", []):
            text = content.get("text")
            if text:
                collected.append(text)
    return "\n".join(collected)


def _extract_json_object(raw_text):
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw_text, re.DOTALL)
        if not match:
            raise ValueError("No JSON object found in OCR response.")
        return json.loads(match.group(0))


def _fallback_extraction(file_path):
    path = Path(file_path)
    stem = path.stem.replace("_", " ").replace("-", " ")
    total_match = re.search(r"(\d+[.,]\d{2})", stem)
    detected_total = float(total_match.group(1).replace(",", ".")) if total_match else 120.0
    category_name = _guess_category(stem)

    return {
        "supplier_name": stem.title()[:80],
        "invoice_number": f"INV-{path.stem[:10].upper()}",
        "invoice_date": datetime.now(timezone.utc).date().isoformat(),
        "subtotal_amount": round(detected_total / 1.12, 2),
        "tax_amount": round(detected_total - (detected_total / 1.12), 2),
        "total_amount": detected_total,
        "currency": "USD",
        "category_name": category_name,
        "ocr_raw_text": f"Fallback extraction generated from file name: {path.name}",
        "ocr_confidence": 0.42,
        "extraction_status": "fallback",
    }


def _merge_extractions(heuristic_data, ai_data, prefer_ai=False):
    merged = {}
    field_names = [
        "supplier_name",
        "invoice_number",
        "invoice_date",
        "subtotal_amount",
        "tax_amount",
        "total_amount",
        "currency",
        "category_name",
    ]

    primary = ai_data if prefer_ai else heuristic_data
    secondary = heuristic_data if prefer_ai else ai_data

    for field_name in field_names:
        primary_value = primary.get(field_name)
        secondary_value = secondary.get(field_name)

        if field_name == "category_name" and primary_value in (None, "", "Other"):
            merged[field_name] = secondary_value or primary_value
        else:
            merged[field_name] = primary_value if primary_value not in (None, "") else secondary_value

    merged["ocr_raw_text"] = (
        heuristic_data.get("ocr_raw_text")
        or ai_data.get("ocr_raw_text")
        or ""
    )[:5000]
    merged["ocr_confidence"] = max(
        _to_float(ai_data.get("ocr_confidence"), default=0) or 0,
        _to_float(heuristic_data.get("ocr_confidence"), default=0) or 0,
    )
    merged["extraction_status"] = "success"
    return merged


def _guess_category(text):
    lowered = text.lower()
    if any(word in lowered for word in ["hotel", "hostal", "lodging", "stay"]):
        return "Lodging"
    if any(word in lowered for word in ["meal", "food", "dinner", "lunch", "breakfast"]):
        return "Meals"
    if any(word in lowered for word in ["taxi", "uber", "cab"]):
        return "Taxi"
    if any(word in lowered for word in ["bus", "train", "flight", "air", "transport"]):
        return "Transport"
    if any(word in lowered for word in ["office", "supplies"]):
        return "Office"
    return "Other"


def _extract_supplier_name(text):
    label_match = re.search(
        r"(?:Proveedor|Emisor|Raz[oó]n Social Emisor)\s*[:\-]\s*(.+)",
        text,
        re.IGNORECASE,
    )
    if label_match:
        return _clean_supplier_value(label_match.group(1))

    lines = [line.strip() for line in text.splitlines() if line.strip()]
    for line in lines[:10]:
        upper_line = line.upper()
        if any(upper_line.startswith(prefix) for prefix in IGNORED_SUPPLIER_PREFIXES):
            continue
        if re.fullmatch(r"[\d\W_]+", line):
            continue
        if len(re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñ]", line)) < 4:
            continue
        return _clean_supplier_value(line)
    return None


def _clean_supplier_value(value):
    return re.sub(r"\s{2,}", " ", value).strip(" :-")


def _extract_invoice_number(text):
    patterns = [
        r"(?:No\.|No|Nro\.|Nro|N[uú]mero de factura|Factura Nro)\s*[:#]?\s*([A-Z0-9]{3,}(?:-[A-Z0-9]{2,})+)",
        r"(?:No\.|No|Nro\.|Nro)\s*[:#]?\s*([A-Z0-9]{6,})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return match.group(1).strip()
    return None


def _extract_date(text):
    patterns = [
        r"Fecha(?: de Emisi[oó]n| Emisi[oó]n)?\s*[:\-]?\s*([0-9]{2}[/-][0-9]{2}[/-][0-9]{4})",
        r"([0-9]{4}[/-][0-9]{2}[/-][0-9]{2})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return _normalize_date(match.group(1))
    return None


def _extract_amount_by_labels(text, labels):
    for label in labels:
        pattern = rf"{re.escape(label)}\s*[:\-]?\s*\$?\s*([0-9][0-9.,]*)"
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            value = _to_float(match.group(1))
            if value is not None:
                return value
    return None


def _estimate_text_confidence(**fields):
    filled = sum(1 for value in fields.values() if value not in (None, ""))
    return round(min(0.98, 0.45 + filled * 0.08), 2)


def _detect_currency(text):
    upper_text = text.upper()
    if " USD" in upper_text or "$" in text or "DÓLAR" in upper_text or "DOLAR" in upper_text:
        return "USD"
    if " EUR" in upper_text or "€" in text:
        return "EUR"
    if " GBP" in upper_text or "£" in text:
        return "GBP"
    return "USD"


def _image_mime_type(file_type):
    return {
        "png": "image/png",
        "jpg": "image/jpeg",
        "webp": "image/webp",
        "bmp": "image/bmp",
        "tiff": "image/tiff",
    }.get(file_type, "image/jpeg")


def _normalize_extraction(data, fallback_path):
    normalized = dict(data)
    normalized["supplier_name"] = normalized.get("supplier_name") or fallback_path.stem.title()
    normalized["invoice_number"] = normalized.get("invoice_number") or f"INV-{fallback_path.stem[:8].upper()}"
    normalized["invoice_date"] = _normalize_date(normalized.get("invoice_date"))
    normalized["subtotal_amount"] = _to_float(normalized.get("subtotal_amount"))
    normalized["tax_amount"] = _to_float(normalized.get("tax_amount"))
    normalized["total_amount"] = _to_float(normalized.get("total_amount"))
    normalized["currency"] = (normalized.get("currency") or "USD").upper()
    normalized["category_name"] = normalized.get("category_name") or _guess_category(fallback_path.name)
    return normalized


def _normalize_date(raw_value):
    if not raw_value:
        return None
    try:
        return datetime.fromisoformat(str(raw_value)).date().isoformat()
    except ValueError:
        for pattern in ("%d/%m/%Y", "%m/%d/%Y", "%Y/%m/%d", "%d-%m-%Y", "%Y-%m-%d"):
            try:
                return datetime.strptime(str(raw_value), pattern).date().isoformat()
            except ValueError:
                continue
    return None


def _to_float(value, default=None):
    if value in (None, ""):
        return default
    try:
        normalized = re.sub(r"[^\d,.\-]", "", str(value))
        if not normalized:
            return default

        if "," in normalized and "." in normalized:
            if normalized.rfind(",") > normalized.rfind("."):
                normalized = normalized.replace(".", "").replace(",", ".")
            else:
                normalized = normalized.replace(",", "")
        elif normalized.count(",") == 1 and normalized.count(".") == 0:
            normalized = normalized.replace(",", ".")
        elif normalized.count(".") > 1:
            normalized = normalized.replace(".", "")

        return round(float(normalized), 2)
    except ValueError:
        return default
