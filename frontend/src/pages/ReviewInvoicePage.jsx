import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { buttonClassName } from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import InvoiceForm from "../components/InvoiceForm";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../hooks/useAuth";
import { getCategories } from "../services/categoryService";
import { getInvoice, updateInvoice } from "../services/invoiceService";
import { toAbsoluteFileUrl } from "../utils/formatters";

function ReviewInvoicePage() {
  const { reportId, invoiceId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [invoiceResponse, categoriesResponse] = await Promise.all([
          getInvoice(invoiceId, token),
          getCategories(token),
        ]);

        if (!ignore) {
          setInvoice(invoiceResponse.invoice);
          setCategories(categoriesResponse.categories);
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

    loadData();
    return () => {
      ignore = true;
    };
  }, [invoiceId, token]);

  function handleChange(event) {
    const { name, value } = event.target;
    setInvoice((current) => ({
      ...current,
      [name]: name === "category_id" ? (value ? Number(value) : "") : value,
    }));
    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });
  }

  function validateInvoice(values) {
    const nextErrors = {};
    if (!values.supplier_name?.trim()) {
      nextErrors.supplier_name = "Supplier name is required.";
    }
    if (!values.invoice_date) {
      nextErrors.invoice_date = "Invoice date is required.";
    }
    if (!values.total_amount && values.total_amount !== 0) {
      nextErrors.total_amount = "Total amount is required.";
    }
    return nextErrors;
  }

  async function saveInvoice() {
    setSaving(true);
    setError("");
    const validationErrors = validateInvoice(invoice);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError("The invoice still has missing required fields.");
      setSaving(false);
      return;
    }

    try {
      await updateInvoice(invoiceId, invoice, token);
      navigate(`/reports/${reportId}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await saveInvoice();
  }

  const reviewStatus = !invoice
    ? "Needs review"
    : !invoice.supplier_name || !invoice.invoice_date || (!invoice.total_amount && invoice.total_amount !== 0)
      ? "Missing required field"
      : invoice.is_user_corrected
        ? "Validated"
        : "Needs review";

  if (loading) {
    return <LoadingSpinner label="Loading extracted invoice data..." />;
  }

  if (!invoice) {
    return (
      <EmptyState
        title="Invoice not available"
        description={error || "The uploaded invoice could not be loaded for review."}
        action={
          <Link
            to={`/reports/${reportId}`}
            className={buttonClassName({ variant: "primary" })}
          >
            Return to report
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="app-page-title">Review Extracted Invoice Data</h1>
          <p className="mt-1 text-[14px] text-text-secondary">
            Review required fields before saving the invoice to the report.
          </p>
        </div>
        <Link to={`/reports/${reportId}`} className={buttonClassName({ variant: "secondary" })}>
          Back to report
        </Link>
      </div>

      {error ? (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card title="File summary" description="Uploaded document and extraction status.">
          <div className="space-y-4">
            <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
              <p className="text-[12px] text-text-muted">File name</p>
              <p className="mt-1 text-[14px] font-medium text-text-primary">{invoice.file_name}</p>
            </div>
            <div className="flex items-center justify-between rounded-[8px] border border-border bg-app-bg px-4 py-3">
              <span className="text-[13px] text-text-secondary">Review status</span>
              <StatusBadge status={reviewStatus} />
            </div>
            <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
              <p className="text-[12px] text-text-muted">Extraction confidence</p>
              <p className="mt-1 text-[14px] font-medium text-text-primary">
                {invoice.ocr_confidence ? `${Math.round(invoice.ocr_confidence * 100)}%` : "Not available"}
              </p>
            </div>
            <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
              <p className="text-[12px] text-text-muted">Current status</p>
              <p className="mt-1 text-[14px] text-text-primary capitalize">{invoice.extraction_status}</p>
            </div>
            <a
              href={toAbsoluteFileUrl(invoice.file_url)}
              target="_blank"
              rel="noreferrer"
              className={buttonClassName({ variant: "secondary" })}
            >
              Open file
            </a>
          </div>
        </Card>

        <InvoiceForm
          invoice={invoice}
          categories={categories}
          errors={fieldErrors}
          reviewStatus={reviewStatus}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onMarkReviewed={saveInvoice}
          onBack={() => navigate(`/reports/${reportId}`)}
          saving={saving}
          disableSave={reviewStatus === "Missing required field"}
        />
      </div>
    </div>
  );
}

export default ReviewInvoicePage;
