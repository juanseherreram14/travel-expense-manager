import Button from "./Button";
import Card from "./Card";
import Input from "./Input";
import Select from "./Select";
import StatusBadge from "./StatusBadge";
import Textarea from "./Textarea";

function InvoiceForm({
  invoice,
  categories,
  errors = {},
  reviewStatus,
  onChange,
  onSubmit,
  onMarkReviewed,
  onBack,
  saving,
  disableSave = false,
}) {
  const categoryOptions = categories.map((category) => ({
    value: String(category.id),
    label: category.name,
  }));

  const paymentMethodOptions = [
    { value: "Cash", label: "Cash" },
    { value: "Corporate card", label: "Corporate card" },
    { value: "Personal card", label: "Personal card" },
    { value: "Bank transfer", label: "Bank transfer" },
    { value: "Other", label: "Other" },
  ];

  return (
    <Card
      title="Extracted invoice data"
      description="Review required fields before saving."
      actions={<StatusBadge status={reviewStatus} />}
      className="h-full"
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Supplier name"
            name="supplier_name"
            value={invoice.supplier_name}
            onChange={onChange}
            required
            error={errors.supplier_name}
          />
          <Input
            label="Invoice number"
            name="invoice_number"
            value={invoice.invoice_number}
            onChange={onChange}
            error={errors.invoice_number}
          />
          <Input
            label="Invoice date"
            name="invoice_date"
            type="date"
            value={invoice.invoice_date}
            onChange={onChange}
            required
            error={errors.invoice_date}
          />
          <Select
            label="Category"
            name="category_id"
            value={invoice.category_id ? String(invoice.category_id) : ""}
            onChange={onChange}
            options={categoryOptions}
            placeholder="Select category"
            error={errors.category_id}
          />
          <Input
            label="Subtotal"
            name="subtotal_amount"
            type="number"
            value={invoice.subtotal_amount ?? ""}
            onChange={onChange}
            error={errors.subtotal_amount}
          />
          <Input
            label="Tax amount"
            name="tax_amount"
            type="number"
            value={invoice.tax_amount ?? ""}
            onChange={onChange}
            error={errors.tax_amount}
          />
          <Input
            label="Total amount"
            name="total_amount"
            type="number"
            value={invoice.total_amount ?? ""}
            onChange={onChange}
            required
            error={errors.total_amount}
          />
          <Input
            label="Currency"
            name="currency"
            value={invoice.currency}
            onChange={onChange}
            required
            error={errors.currency}
          />
          <Select
            label="Payment method"
            name="payment_method"
            value={invoice.payment_method || ""}
            onChange={onChange}
            options={paymentMethodOptions}
            placeholder="Select payment method"
          />
          <div />
          <div className="md:col-span-2">
            <Textarea
              label="Notes"
              name="notes"
              value={invoice.notes || ""}
              onChange={onChange}
              rows={3}
              helperText="Add any clarification for finance review."
            />
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
          <Button variant="secondary" onClick={onBack}>
            Back
          </Button>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="secondary"
              onClick={onMarkReviewed}
              disabled={saving || disableSave}
            >
              Mark as reviewed
            </Button>
            <Button type="submit" variant="primary" disabled={saving || disableSave}>
              {saving ? "Saving invoice..." : "Save invoice"}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}

export default InvoiceForm;
