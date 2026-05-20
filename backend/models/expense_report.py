from datetime import datetime, timezone

from extensions import db


class ExpenseReport(db.Model):
    __tablename__ = "expense_reports"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    title = db.Column(db.String(150), nullable=False)
    employee_name = db.Column(db.String(150))
    department = db.Column(db.String(120))
    currency = db.Column(db.String(10), default="USD")
    trip_purpose = db.Column(db.String(200), nullable=False)
    destination = db.Column(db.String(150), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(40), default="Draft", nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = db.relationship("User", back_populates="reports")
    invoices = db.relationship(
        "Invoice",
        back_populates="report",
        cascade="all, delete-orphan",
        order_by="desc(Invoice.created_at)",
    )

    def to_dict(self, include_invoices=False):
        data = {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "employee_name": self.employee_name or "",
            "department": self.department or "",
            "currency": self.currency or "USD",
            "trip_purpose": self.trip_purpose,
            "destination": self.destination,
            "start_date": self.start_date.isoformat(),
            "end_date": self.end_date.isoformat(),
            "status": self.status,
            "notes": self.notes or "",
            "invoice_count": len(self.invoices),
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }
        if include_invoices:
            data["invoices"] = [invoice.to_dict() for invoice in self.invoices]
        return data
