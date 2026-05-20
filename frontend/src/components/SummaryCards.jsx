import { formatCurrency } from "../utils/formatters";

function SummaryCards({ summary }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-3xl bg-white p-5 shadow-soft">
        <p className="text-sm text-ink/65">Invoices</p>
        <p className="mt-2 text-3xl font-semibold">{summary?.invoice_count ?? 0}</p>
      </div>
      <div className="rounded-3xl bg-white p-5 shadow-soft">
        <p className="text-sm text-ink/65">Overall total</p>
        <p className="mt-2 text-3xl font-semibold">
          {formatCurrency(summary?.overall_total ?? 0, "USD")}
        </p>
      </div>
      <div className="rounded-3xl bg-white p-5 shadow-soft">
        <p className="text-sm text-ink/65">Currencies</p>
        <p className="mt-2 text-3xl font-semibold">
          {summary?.totals_by_currency?.length ?? 0}
        </p>
      </div>
    </div>
  );
}

export default SummaryCards;
