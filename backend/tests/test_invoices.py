from io import BytesIO

from extensions import db
from models import ExpenseCategory, Invoice


def test_upload_invoice_success(client, auth_headers, report_id, monkeypatch):
    def fake_extract_invoice_data(_path, _file_type):
        return {
            "supplier_name": "Hotel Central",
            "invoice_number": "INV-2026-99",
            "invoice_date": "2026-05-22",
            "subtotal_amount": 100.0,
            "tax_amount": 12.0,
            "total_amount": 112.0,
            "currency": "USD",
            "category_name": "Lodging",
            "ocr_raw_text": "Hotel Central invoice",
            "ocr_confidence": 0.91,
            "extraction_status": "success",
        }

    monkeypatch.setattr("routes.invoices.extract_invoice_data", fake_extract_invoice_data)

    response = client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"fake binary"), "hotel_receipt.png")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 201
    invoice = response.get_json()["invoice"]
    assert invoice["supplier_name"] == "Hotel Central"
    assert invoice["category_name"] == "Lodging"


def test_invalid_file_type(client, auth_headers, report_id):
    response = client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"bad file"), "notes.exe")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 400
    assert "Unsupported file type" in response.get_json()["error"]


def test_text_file_upload_success(client, auth_headers, report_id, monkeypatch):
    def fake_extract_invoice_data(_path, _file_type):
        return {
            "supplier_name": "Proveedor TXT",
            "invoice_number": "TXT-001",
            "invoice_date": "2026-05-22",
            "subtotal_amount": 50.0,
            "tax_amount": 6.0,
            "total_amount": 56.0,
            "currency": "USD",
            "category_name": "Office",
            "ocr_raw_text": "plain text invoice",
            "ocr_confidence": 0.8,
            "extraction_status": "success",
        }

    monkeypatch.setattr("routes.invoices.extract_invoice_data", fake_extract_invoice_data)

    response = client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"Proveedor TXT\nVALOR TOTAL 56.00"), "invoice.txt")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 201
    invoice = response.get_json()["invoice"]
    assert invoice["file_type"] == "txt"
    assert invoice["supplier_name"] == "Proveedor TXT"


def test_update_invoice_data(client, auth_headers, report_id, app, monkeypatch):
    def fake_extract_invoice_data(_path, _file_type):
        return {
            "supplier_name": "Taxi Express",
            "invoice_number": "INV-1",
            "invoice_date": "2026-05-23",
            "subtotal_amount": 10.0,
            "tax_amount": 1.2,
            "total_amount": 11.2,
            "currency": "USD",
            "category_name": "Taxi",
            "ocr_raw_text": "Taxi receipt",
            "ocr_confidence": 0.85,
            "extraction_status": "success",
        }

    monkeypatch.setattr("routes.invoices.extract_invoice_data", fake_extract_invoice_data)
    upload_response = client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"fake binary"), "taxi.png")},
        content_type="multipart/form-data",
    )
    invoice_id = upload_response.get_json()["invoice"]["id"]

    with app.app_context():
        meals_category = ExpenseCategory.query.filter_by(name="Meals").first()

    response = client.put(
        f"/api/invoices/{invoice_id}",
        headers=auth_headers,
        json={
            "supplier_name": "Cafe Aroma",
            "invoice_number": "INV-2",
            "invoice_date": "2026-05-23",
            "subtotal_amount": 18.5,
            "tax_amount": 2.22,
            "total_amount": 20.72,
            "currency": "USD",
            "category_id": meals_category.id,
        },
    )

    assert response.status_code == 200
    invoice = response.get_json()["invoice"]
    assert invoice["supplier_name"] == "Cafe Aroma"
    assert invoice["category_name"] == "Meals"
    assert invoice["is_user_corrected"] is True


def test_delete_invoice(client, auth_headers, report_id, app, monkeypatch):
    def fake_extract_invoice_data(_path, _file_type):
        return {
            "supplier_name": "Bus Line",
            "invoice_number": "INV-3",
            "invoice_date": "2026-05-23",
            "subtotal_amount": 5.0,
            "tax_amount": 0.6,
            "total_amount": 5.6,
            "currency": "USD",
            "category_name": "Transport",
            "ocr_raw_text": "Bus ticket",
            "ocr_confidence": 0.82,
            "extraction_status": "success",
        }

    monkeypatch.setattr("routes.invoices.extract_invoice_data", fake_extract_invoice_data)
    upload_response = client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"fake binary"), "bus.png")},
        content_type="multipart/form-data",
    )
    invoice_id = upload_response.get_json()["invoice"]["id"]

    response = client.delete(f"/api/invoices/{invoice_id}", headers=auth_headers)
    assert response.status_code == 200

    with app.app_context():
        assert db.session.get(Invoice, invoice_id) is None


def test_report_summary(client, auth_headers, report_id, monkeypatch):
    responses = [
        {
            "supplier_name": "Hotel Central",
            "invoice_number": "INV-HOTEL",
            "invoice_date": "2026-05-22",
            "subtotal_amount": 100.0,
            "tax_amount": 12.0,
            "total_amount": 112.0,
            "currency": "USD",
            "category_name": "Lodging",
            "ocr_raw_text": "Hotel invoice",
            "ocr_confidence": 0.92,
            "extraction_status": "success",
        },
        {
            "supplier_name": "Cafe Aroma",
            "invoice_number": "INV-MEAL",
            "invoice_date": "2026-05-22",
            "subtotal_amount": 20.0,
            "tax_amount": 2.4,
            "total_amount": 22.4,
            "currency": "USD",
            "category_name": "Meals",
            "ocr_raw_text": "Meal invoice",
            "ocr_confidence": 0.9,
            "extraction_status": "success",
        },
    ]

    def fake_extract_invoice_data(_path, _file_type):
        return responses.pop(0)

    monkeypatch.setattr("routes.invoices.extract_invoice_data", fake_extract_invoice_data)

    client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"file 1"), "hotel.png")},
        content_type="multipart/form-data",
    )
    client.post(
        f"/api/reports/{report_id}/invoices",
        headers=auth_headers,
        data={"file": (BytesIO(b"file 2"), "meal.png")},
        content_type="multipart/form-data",
    )

    response = client.get(f"/api/reports/{report_id}/summary", headers=auth_headers)
    summary = response.get_json()["summary"]
    assert summary["invoice_count"] == 2
    assert summary["overall_total"] == 134.4
    assert summary["totals_by_currency"][0]["currency"] == "USD"
