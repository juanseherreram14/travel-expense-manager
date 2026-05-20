from datetime import datetime, timezone

from extensions import db


class Invoice(db.Model):
    __tablename__ = "invoices"

    id = db.Column(db.Integer, primary_key=True)
    report_id = db.Column(db.Integer, db.ForeignKey("expense_reports.id"), nullable=False, index=True)
    category_id = db.Column(db.Integer, db.ForeignKey("expense_categories.id"))
    file_name = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_type = db.Column(db.String(20), nullable=False)
    supplier_name = db.Column(db.String(200))
    invoice_number = db.Column(db.String(120))
    invoice_date = db.Column(db.Date)
    subtotal_amount = db.Column(db.Float)
    tax_amount = db.Column(db.Float)
    total_amount = db.Column(db.Float)
    currency = db.Column(db.String(10), default="USD")
    payment_method = db.Column(db.String(120))
    notes = db.Column(db.Text)
    ocr_raw_text = db.Column(db.Text)
    ocr_confidence = db.Column(db.Float)
    extraction_status = db.Column(db.String(40), default="pending", nullable=False)
    is_user_corrected = db.Column(db.Boolean, default=False, nullable=False)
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

    report = db.relationship("ExpenseReport", back_populates="invoices")
    category = db.relationship("ExpenseCategory", back_populates="invoices")

    def to_dict(self):
        file_name = self.file_path.rsplit("/", 1)[-1].rsplit("\\", 1)[-1]
        return {
            "id": self.id,
            "report_id": self.report_id,
            "category_id": self.category_id,
            "category_name": self.category.name if self.category else None,
            "file_name": self.file_name,
            "file_type": self.file_type,
            "file_url": f"/uploads/{file_name}",
            "supplier_name": self.supplier_name or "",
            "invoice_number": self.invoice_number or "",
            "invoice_date": self.invoice_date.isoformat() if self.invoice_date else "",
            "subtotal_amount": self.subtotal_amount,
            "tax_amount": self.tax_amount,
            "total_amount": self.total_amount,
            "currency": self.currency or "USD",
            "payment_method": self.payment_method or "",
            "notes": self.notes or "",
            "ocr_raw_text": self.ocr_raw_text or "",
            "ocr_confidence": self.ocr_confidence,
            "extraction_status": self.extraction_status,
            "is_user_corrected": self.is_user_corrected,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }
