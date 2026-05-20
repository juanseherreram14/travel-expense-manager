import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Card from "../components/Card";
import DataTable from "../components/DataTable";
import EmptyState from "../components/EmptyState";
import Input from "../components/Input";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { buttonClassName } from "../components/Button";
import { useAuth } from "../hooks/useAuth";
import { getInvoiceHistory } from "../services/invoiceService";
import { formatCurrency, formatDate } from "../utils/formatters";

function InvoiceHistoryPage() {
  const { token } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadInvoices() {
      try {
        const response = await getInvoiceHistory(token);
        if (!ignore) {
          setInvoices(response.invoices);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(requestError.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInvoices();
    return () => {
      ignore = true;
    };
  }, [token]);

  const filteredInvoices = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return invoices;
    }
    return invoices.filter((invoice) =>
      [invoice.supplier_name, invoice.invoice_number, invoice.category_name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalized)),
    );
  }, [invoices, query]);

  const columns = [
    {
      key: "supplier_name",
      header: "Supplier",
      render: (invoice) => (
        <div>
          <p className="font-medium text-text-primary">{invoice.supplier_name || invoice.file_name}</p>
          <p className="text-[12px] text-text-muted">{invoice.invoice_number || "Invoice number not provided"}</p>
        </div>
      ),
    },
    { key: "category_name", header: "Category", render: (invoice) => invoice.category_name || "Unassigned" },
    { key: "invoice_date", header: "Invoice date", render: (invoice) => formatDate(invoice.invoice_date) },
    { key: "currency", header: "Currency", render: (invoice) => invoice.currency || "USD" },
    {
      key: "total_amount",
      header: "Total amount",
      align: "right",
      render: (invoice) => formatCurrency(invoice.total_amount, invoice.currency),
    },
    {
      key: "status",
      header: "Status",
      render: (invoice) => (
        <StatusBadge
          status={
            !invoice.supplier_name || !invoice.invoice_date || (!invoice.total_amount && invoice.total_amount !== 0)
              ? "Missing required field"
              : invoice.is_user_corrected
                ? "Validated"
                : "Needs review"
          }
        />
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading invoice history..." />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="app-page-title">Invoices</h1>
        <p className="mt-1 text-[14px] text-text-secondary">
          Search invoice records across all expense reports.
        </p>
      </div>

      {error ? (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      ) : null}

      <Card title="Invoice history" description="Filter invoices by supplier, invoice number, or category.">
        <div className="max-w-md">
          <Input
            label="Search invoices"
            name="search_invoices"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by supplier, invoice, or category"
          />
        </div>
        <div className="mt-4">
          {filteredInvoices.length === 0 ? (
            <EmptyState
              title="No invoice records match the current search."
              description="Upload an invoice or clear the search field to see all stored records."
              action={
                <Link to="/reports/new" className={buttonClassName({ variant: "primary" })}>
                  Create report
                </Link>
              }
            />
          ) : (
            <DataTable
              columns={columns}
              data={filteredInvoices}
              emptyTitle="No invoices available."
              emptyDescription="Upload an invoice to populate this section."
            />
          )}
        </div>
      </Card>
    </div>
  );
}

export default InvoiceHistoryPage;
