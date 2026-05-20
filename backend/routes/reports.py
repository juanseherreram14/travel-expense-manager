from datetime import date

from flask import Blueprint, g, jsonify, request

from extensions import db
from models import ExpenseReport
from services.auth_service import auth_required
from services.summary_service import build_report_summary


reports_bp = Blueprint("reports", __name__, url_prefix="/api/reports")


def _parse_report_payload(payload):
    required_fields = ["title", "trip_purpose", "destination", "start_date", "end_date"]
    missing = [field for field in required_fields if not payload.get(field)]
    if missing:
        return None, f"Missing required fields: {', '.join(missing)}."

    try:
        start_date = date.fromisoformat(payload["start_date"])
        end_date = date.fromisoformat(payload["end_date"])
    except ValueError:
        return None, "Dates must use the YYYY-MM-DD format."

    if end_date < start_date:
        return None, "End date cannot be before the start date."

    return {
        "title": payload["title"].strip(),
        "employee_name": (payload.get("employee_name") or g.current_user.name).strip(),
        "department": (payload.get("department") or "").strip(),
        "currency": (payload.get("currency") or "USD").strip().upper(),
        "trip_purpose": payload["trip_purpose"].strip(),
        "destination": payload["destination"].strip(),
        "start_date": start_date,
        "end_date": end_date,
        "status": payload.get("status", "Draft").strip() or "Draft",
        "notes": (payload.get("notes") or "").strip(),
    }, None


def _get_owned_report(report_id):
    return ExpenseReport.query.filter_by(id=report_id, user_id=g.current_user.id).first()


@reports_bp.post("")
@auth_required
def create_report():
    payload = request.get_json() or {}
    values, error = _parse_report_payload(payload)
    if error:
        return jsonify({"error": error}), 400

    report = ExpenseReport(user_id=g.current_user.id, **values)
    db.session.add(report)
    db.session.commit()
    return jsonify({"report": report.to_dict()}), 201


@reports_bp.get("")
@auth_required
def list_reports():
    reports = (
        ExpenseReport.query.filter_by(user_id=g.current_user.id)
        .order_by(ExpenseReport.created_at.desc())
        .all()
    )
    return jsonify({"reports": [report.to_dict() for report in reports]})


@reports_bp.get("/<int:report_id>")
@auth_required
def get_report(report_id):
    report = _get_owned_report(report_id)
    if not report:
        return jsonify({"error": "Expense report not found."}), 404
    return jsonify({"report": report.to_dict(include_invoices=True)})


@reports_bp.put("/<int:report_id>")
@auth_required
def update_report(report_id):
    report = _get_owned_report(report_id)
    if not report:
        return jsonify({"error": "Expense report not found."}), 404

    payload = request.get_json() or {}
    values, error = _parse_report_payload(payload)
    if error:
        return jsonify({"error": error}), 400

    for key, value in values.items():
        setattr(report, key, value)
    db.session.commit()
    return jsonify({"report": report.to_dict()})


@reports_bp.delete("/<int:report_id>")
@auth_required
def delete_report(report_id):
    report = _get_owned_report(report_id)
    if not report:
        return jsonify({"error": "Expense report not found."}), 404
    db.session.delete(report)
    db.session.commit()
    return jsonify({"message": "Expense report deleted."})


@reports_bp.get("/<int:report_id>/summary")
@auth_required
def get_report_summary(report_id):
    report = _get_owned_report(report_id)
    if not report:
        return jsonify({"error": "Expense report not found."}), 404
    return jsonify({"summary": build_report_summary(report)})
