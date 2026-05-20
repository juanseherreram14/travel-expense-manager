from datetime import date

from flask import Blueprint, current_app, g, jsonify, request

from extensions import db
from models import ExpenseCategory, ExpenseReport, Invoice
from services.auth_service import auth_required
from services.file_service import allowed_file, detect_file_type, save_upload
from services.ocr_service import extract_invoice_data


invoices_bp = Blueprint("invoices", __name__, url_prefix="/api")


def _owned_report(report_id):
    return ExpenseReport.query.filter_by(id=report_id, user_id=g.current_user.id).first()


def _owned_invoice(invoice_id):
    return (
        Invoice.query.join(ExpenseReport)
        .filter(Invoice.id == invoice_id, ExpenseReport.user_id == g.current_user.id)
        .first()
    )


def _find_category(category_id=None, category_name=None):
    if category_id:
        return db.session.get(ExpenseCategory, category_id)
    if category_name:
        return ExpenseCategory.query.filter_by(name=category_name).first()
    return None


def _apply_invoice_updates(invoice, payload):
    invoice.supplier_name = (payload.get("supplier_name") or "").strip()
    invoice.invoice_number = (payload.get("invoice_number") or "").strip()
    invoice.currency = (payload.get("currency") or "USD").strip().upper()
    invoice.payment_method = (payload.get("payment_method") or "").strip()
    invoice.notes = (payload.get("notes") or "").strip()

    invoice_date = payload.get("invoice_date")
    invoice.invoice_date = date.fromisoformat(invoice_date) if invoice_date else None

    for numeric_field in ["subtotal_amount", "tax_amount", "total_amount"]:
        value = payload.get(numeric_field)
        setattr(invoice, numeric_field, float(value) if value not in (None, "") else None)

    category = _find_category(
        category_id=payload.get("category_id"),
        category_name=payload.get("category_name"),
    )
    if category:
        invoice.category = category


@invoices_bp.get("/categories")
@auth_required
def list_categories():
    categories = ExpenseCategory.query.order_by(ExpenseCategory.name.asc()).all()
    return jsonify({"categories": [category.to_dict() for category in categories]})


@invoices_bp.post("/reports/<int:report_id>/invoices")
@auth_required
def upload_invoice(report_id):
    report = _owned_report(report_id)
    if not report:
        return jsonify({"error": "Expense report not found."}), 404

    file = request.files.get("file")
    if not file or not file.filename:
        return jsonify({"error": "An invoice or receipt file is required."}), 400

    if not allowed_file(file.filename, file.content_type):
        return (
            jsonify(
                {
                    "error": (
                        "Unsupported file type. Try PDF, JPG, PNG, WEBP, TIFF, BMP, "
                        "TXT, CSV, JSON, XML, or HTML."
                    )
                }
            ),
            400,
        )

    file_type = detect_file_type(file.filename, file.content_type)
    saved_path = save_upload(file, current_app.config["UPLOAD_FOLDER"], file_type)
    extracted = extract_invoice_data(saved_path, file_type)

    category = _find_category(category_name=extracted.get("category_name"))
    invoice = Invoice(
        report_id=report.id,
        category=category,
        file_name=file.filename,
        file_path=str(saved_path),
        file_type=file_type,
        supplier_name=extracted.get("supplier_name"),
        invoice_number=extracted.get("invoice_number"),
        invoice_date=date.fromisoformat(extracted["invoice_date"]) if extracted.get("invoice_date") else None,
        subtotal_amount=extracted.get("subtotal_amount"),
        tax_amount=extracted.get("tax_amount"),
        total_amount=extracted.get("total_amount"),
        currency=extracted.get("currency") or "USD",
        payment_method=extracted.get("payment_method") or "",
        notes=extracted.get("notes") or "",
        ocr_raw_text=extracted.get("ocr_raw_text"),
        ocr_confidence=extracted.get("ocr_confidence"),
        extraction_status=extracted.get("extraction_status", "success"),
    )
    db.session.add(invoice)
    db.session.commit()
    return jsonify({"invoice": invoice.to_dict()}), 201


@invoices_bp.get("/reports/<int:report_id>/invoices")
@auth_required
def list_report_invoices(report_id):
    report = _owned_report(report_id)
    if not report:
        return jsonify({"error": "Expense report not found."}), 404
    return jsonify({"invoices": [invoice.to_dict() for invoice in report.invoices]})


@invoices_bp.get("/invoices")
@auth_required
def list_all_invoices():
    invoices = (
        Invoice.query.join(ExpenseReport)
        .filter(ExpenseReport.user_id == g.current_user.id)
        .order_by(Invoice.created_at.desc())
        .all()
    )
    return jsonify({"invoices": [invoice.to_dict() for invoice in invoices]})


@invoices_bp.get("/invoices/<int:invoice_id>")
@auth_required
def get_invoice(invoice_id):
    invoice = _owned_invoice(invoice_id)
    if not invoice:
        return jsonify({"error": "Invoice not found."}), 404
    return jsonify({"invoice": invoice.to_dict()})


@invoices_bp.put("/invoices/<int:invoice_id>")
@auth_required
def update_invoice(invoice_id):
    invoice = _owned_invoice(invoice_id)
    if not invoice:
        return jsonify({"error": "Invoice not found."}), 404

    payload = request.get_json() or {}
    try:
        _apply_invoice_updates(invoice, payload)
    except ValueError:
        return jsonify({"error": "Invalid invoice date or numeric values."}), 400

    invoice.is_user_corrected = True
    db.session.commit()
    return jsonify({"invoice": invoice.to_dict()})


@invoices_bp.delete("/invoices/<int:invoice_id>")
@auth_required
def delete_invoice(invoice_id):
    invoice = _owned_invoice(invoice_id)
    if not invoice:
        return jsonify({"error": "Invoice not found."}), 404
    db.session.delete(invoice)
    db.session.commit()
    return jsonify({"message": "Invoice deleted."})
