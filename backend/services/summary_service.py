from collections import defaultdict


def build_report_summary(report):
    totals_by_category = defaultdict(float)
    totals_by_currency = defaultdict(float)
    invoice_count = 0
    overall_total = 0.0
    tax_total = 0.0

    for invoice in report.invoices:
        invoice_count += 1
        amount = float(invoice.total_amount or 0.0)
        tax_amount = float(invoice.tax_amount or 0.0)
        overall_total += amount
        tax_total += tax_amount
        if invoice.category:
            totals_by_category[invoice.category.name] += amount
        totals_by_currency[invoice.currency or "USD"] += amount

    return {
        "report_id": report.id,
        "invoice_count": invoice_count,
        "overall_total": round(overall_total, 2),
        "tax_total": round(tax_total, 2),
        "totals_by_category": [
            {"category": category, "total": round(total, 2)}
            for category, total in sorted(totals_by_category.items())
        ],
        "totals_by_currency": [
            {"currency": currency, "total": round(total, 2)}
            for currency, total in sorted(totals_by_currency.items())
        ],
    }
