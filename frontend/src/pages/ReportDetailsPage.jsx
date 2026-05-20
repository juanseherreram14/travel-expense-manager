import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Button, { buttonClassName } from "../components/Button";
import Card from "../components/Card";
import DataTable from "../components/DataTable";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import ReportSummaryCard from "../components/ReportSummaryCard";
import { useAuth } from "../hooks/useAuth";
import { deleteInvoice } from "../services/invoiceService";
import { deleteReport, getReport, getReportSummary, updateReport } from "../services/reportService";
import { formatCurrency, formatDate } from "../utils/formatters";

function ReportDetailsPage() {
  const { reportId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const [reportResponse, summaryResponse] = await Promise.all([
        getReport(reportId, token),
        getReportSummary(reportId, token),
      ]);
      setReport(reportResponse.report);
      setSummary(summaryResponse.summary);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [reportId, token]);

  async function handleDeleteInvoice(invoiceId) {
    await deleteInvoice(invoiceId, token);
    await loadData();
  }

  async function handleMarkComplete() {
    try {
      await updateReport(
        reportId,
        {
          ...report,
          status: "Approved",
        },
        token,
      );
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleExportSummary() {
    const exportData = {
      report: {
        title: report.title,
        employee_name: report.employee_name,
        department: report.department,
        destination: report.destination,
        currency: report.currency,
        status: report.status,
      },
      summary,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `report-${report.id}-summary.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleDeleteReport() {
    const confirmed = window.confirm(
      "Delete this expense report and all linked invoices?",
    );
    if (!confirmed) {
      return;
    }

    try {
      await deleteReport(reportId, token);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading report and summary..." />;
  }

  if (!report) {
    return (
      <EmptyState
        title="Report not available"
        description={error || "The selected report could not be loaded."}
        action={
          <Link
            to="/dashboard"
            className={buttonClassName({ variant: "primary" })}
          >
            Return to dashboard
          </Link>
        }
      />
    );
  }

  const invoiceColumns = [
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
    {
      key: "category_name",
      header: "Category",
      render: (invoice) => invoice.category_name || "Unassigned",
    },
    {
      key: "invoice_date",
      header: "Invoice date",
      render: (invoice) => formatDate(invoice.invoice_date),
    },
    {
      key: "tax_amount",
      header: "Tax amount",
      align: "right",
      render: (invoice) => formatCurrency(invoice.tax_amount, invoice.currency),
    },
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
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (invoice) => (
        <div className="flex justify-end gap-2">
          <Link
            to={`/reports/${reportId}/invoices/${invoice.id}/review`}
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Review
          </Link>
          <Button variant="secondary" size="sm" onClick={() => handleDeleteInvoice(invoice.id)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="app-page-title">{report.title}</h1>
          <p className="mt-1 text-[14px] text-text-secondary">
            Review attached invoices, report totals, and current completion status.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={`/reports/${reportId}/upload`} className={buttonClassName({ variant: "primary" })}>
            Add invoice
          </Link>
          <Button variant="secondary" onClick={handleExportSummary}>
            Export summary
          </Button>
          <Button variant="secondary" onClick={handleMarkComplete}>
            Mark report as complete
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      ) : null}

      <Card
        title="Report metadata"
        description="Primary travel and employee information for this expense report."
        actions={<StatusBadge status={report.status} />}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <p className="text-[12px] text-text-muted">Employee</p>
            <p className="mt-1 text-[14px] font-medium text-text-primary">{report.employee_name || "Not specified"}</p>
          </div>
          <div>
            <p className="text-[12px] text-text-muted">Department</p>
            <p className="mt-1 text-[14px] font-medium text-text-primary">{report.department || "Not specified"}</p>
          </div>
          <div>
            <p className="text-[12px] text-text-muted">Travel destination</p>
            <p className="mt-1 text-[14px] font-medium text-text-primary">{report.destination}</p>
          </div>
          <div>
            <p className="text-[12px] text-text-muted">Currency</p>
            <p className="mt-1 text-[14px] font-medium text-text-primary">{report.currency || "USD"}</p>
          </div>
          <div>
            <p className="text-[12px] text-text-muted">Travel dates</p>
            <p className="mt-1 text-[14px] font-medium text-text-primary">
              {formatDate(report.start_date)} - {formatDate(report.end_date)}
            </p>
          </div>
          <div className="xl:col-span-3">
            <p className="text-[12px] text-text-muted">Business purpose</p>
            <p className="mt-1 text-[14px] text-text-primary">{report.trip_purpose}</p>
          </div>
        </div>
        {report.notes ? (
          <div className="mt-4 rounded-[8px] border border-border bg-app-bg px-4 py-3 text-[13px] text-text-secondary">
            <span className="font-medium text-text-primary">Notes:</span> {report.notes}
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-4">
          <Link to={`/reports/${reportId}/edit`} className={buttonClassName({ variant: "secondary" })}>
            Edit report
          </Link>
          <Button variant="danger" onClick={handleDeleteReport}>
            Delete report
          </Button>
        </div>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ReportSummaryCard title="Total amount" value={formatCurrency(summary?.overall_total || 0, report.currency || "USD")} />
        <ReportSummaryCard title="Tax total" value={formatCurrency(summary?.tax_total || 0, report.currency || "USD")} />
        <ReportSummaryCard title="Invoices" value={summary?.invoice_count || 0} />
        <ReportSummaryCard title="Categories" value={summary?.totals_by_category?.length || 0} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card title="Invoices" description="Invoices attached to this report.">
          {report.invoices.length === 0 ? (
            <EmptyState
              title="No invoices have been added to this report yet."
              description="Upload the first invoice to start calculating the travel expense total."
              action={
                <Link to={`/reports/${reportId}/upload`} className={buttonClassName({ variant: "primary" })}>
                  Upload invoice
                </Link>
              }
            />
          ) : (
            <DataTable
              columns={invoiceColumns}
              data={report.invoices}
              emptyTitle="No invoices have been added to this report yet."
              emptyDescription="Upload the first invoice to start calculating the travel expense total."
            />
          )}
        </Card>

        <Card title="Category breakdown" description="Summary totals grouped by category and currency.">
          <div className="space-y-5">
            <div>
              <h3 className="text-[13px] font-medium text-text-primary">By category</h3>
              <div className="mt-3 space-y-2">
                {summary?.totals_by_category?.length ? (
                  summary.totals_by_category.map((item) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between rounded-[8px] border border-border bg-app-bg px-3 py-2.5"
                    >
                      <span className="text-[13px] text-text-secondary">{item.category}</span>
                      <span className="text-[13px] font-medium text-text-primary">
                        {formatCurrency(item.total, report.currency || "USD")}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] text-text-secondary">No category totals are available yet.</p>
                )}
              </div>
            </div>
            <div>
              <h3 className="text-[13px] font-medium text-text-primary">By currency</h3>
              <div className="mt-3 space-y-2">
                {summary?.totals_by_currency?.length ? (
                  summary.totals_by_currency.map((item) => (
                    <div
                      key={item.currency}
                      className="flex items-center justify-between rounded-[8px] border border-border bg-app-bg px-3 py-2.5"
                    >
                      <span className="text-[13px] text-text-secondary">{item.currency}</span>
                      <span className="text-[13px] font-medium text-text-primary">
                        {formatCurrency(item.total, item.currency)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] text-text-secondary">No currency totals are available yet.</p>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ReportDetailsPage;
