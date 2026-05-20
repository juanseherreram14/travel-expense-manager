from pathlib import Path

from services.ocr_service import extract_invoice_data


def test_extract_ecuador_invoice_text_fields(app, tmp_path):
    sample_text = """
JUAN SEBASTIAN HERRERA MOLANO
RUC.: 1756912521001
FACTURA
No.: 001-001-000000004
Razón Social / Nombres y Apellidos: HEINSOHNTECH S.A.
RUC / C.I.: 1792354382001 Fecha Emisión: 31/10/2023
000001 1.00 Desarrollo Prototipo BI Avanzado 1,200.00 0.00 1,200.00
SUBTOTAL SIN IMPUESTOS 1,200.00
IVA 12% 0.00
VALOR TOTAL 1,200.00
""".strip()

    file_path = tmp_path / "factura_ecuador.txt"
    file_path.write_text(sample_text, encoding="utf-8")

    with app.app_context():
        extracted = extract_invoice_data(file_path, "txt")

    assert extracted["supplier_name"] == "JUAN SEBASTIAN HERRERA MOLANO"
    assert extracted["invoice_number"] == "001-001-000000004"
    assert extracted["invoice_date"] == "2023-10-31"
    assert extracted["subtotal_amount"] == 1200.0
    assert extracted["tax_amount"] == 0.0
    assert extracted["total_amount"] == 1200.0
    assert extracted["currency"] == "USD"
    assert extracted["category_name"] == "Other"
