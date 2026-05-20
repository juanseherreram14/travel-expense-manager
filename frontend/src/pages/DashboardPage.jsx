import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import Card from "../components/Card";
import DataTable from "../components/DataTable";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import ReportSummaryCard from "../components/ReportSummaryCard";
import StatusBadge from "../components/StatusBadge";
import { buttonClassName } from "../components/Button";
import { useAuth } from "../hooks/useAuth";
import { getInvoiceHistory } from "../services/invoiceService";
import { getReports } from "../services/reportService";
import { formatCurrency, formatDate } from "../utils/formatters";

function DashboardPage() {
  const { token, user } = useAuth();
  const [reports, setReports] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadDashboardData() {
      try {
        const [reportsResponse, invoicesResponse] = await Promise.all([
          getReports(token),
          getInvoiceHistory(token),
        ]);
        if (!ignore) {
          setReports(reportsResponse.reports);
          setInvoices(invoicesResponse.invoices);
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

    loadDashboardData();
    return () => {
      ignore = true;
    };
  }, [token]);

  const summary = useMemo(() => {
    const pendingReview = reports.filter((report) => report.status !== "Approved").length;
    const approvedReportIds = new Set(
      reports.filter((report) => report.status === "Approved").map((report) => report.id),
    );
    const approvedAmount = invoices
      .filter((invoice) => approvedReportIds.has(invoice.report_id))
      .reduce((sum, invoice) => sum + Number(invoice.total_amount || 0), 0);
    const currentDate = new Date();
    const reportsThisMonth = reports.filter((report) => {
      const createdAt = new Date(report.created_at);
      return (
        createdAt.getMonth() === currentDate.getMonth() &&
        createdAt.getFullYear() === currentDate.getFullYear()
      );
    }).length;

    return {
      pendingReview,
      approvedAmount,
      invoicesUploaded: invoices.length,
      reportsThisMonth,
    };
  }, [invoices, reports]);

  const recentReports = reports.slice(0, 5);

  const recentColumns = [
    {
      key: "title",
      header: "Report",
      render: (report) => (
        <div>
          <p className="font-medium text-text-primary">{report.title}</p>
          <p className="text-[12px] text-text-muted">{report.employee_name || user?.name || "Current user"}</p>
        </div>
      ),
    },
    { key: "destination", header: "Destination" },
    {
      key: "date_range",
      header: "Travel dates",
      render: (report) => `${formatDate(report.start_date)} - ${formatDate(report.end_date)}`,
    },
    {
      key: "status",
      header: "Status",
      render: (report) => <StatusBadge status={report.status} />,
    },
    { key: "invoice_count", header: "Invoices", align: "right" },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (report) => (
        <Link
          to={`/reports/${report.id}`}
          className={buttonClassName({ variant: "secondary", size: "sm" })}
        >
          Open
        </Link>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading reports..." />;
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="app-page-title">Expense Reports</h1>
          <p className="mt-1 text-[14px] text-text-secondary">
            Review pending reports, recent uploads, and the current month&apos;s activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/reports/new" className={buttonClassName({ variant: "primary" })}>
            Create report
          </Link>
          <Link
            to={reports[0] ? `/reports/${reports[0].id}/upload` : "/reports/new"}
            className={buttonClassName({ variant: "secondary" })}
          >
            Upload invoice
          </Link>
        </div>
      </section>

      {error ? (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ReportSummaryCard
          title="Pending review"
          value={summary.pendingReview}
          helper="Reports still awaiting completion or approval."
        />
        <ReportSummaryCard
          title="Approved amount"
          value={formatCurrency(summary.approvedAmount)}
          helper="Total invoice amount from approved reports."
        />
        <ReportSummaryCard
          title="Invoices uploaded"
          value={summary.invoicesUploaded}
          helper="Invoice records currently stored in the system."
        />
        <ReportSummaryCard
          title="Reports this month"
          value={summary.reportsThisMonth}
          helper="Reports created during the current month."
        />
      </section>

      {reports.length === 0 ? (
        <EmptyState
          title="No expense reports have been created yet."
          description="Create a report to start registering travel expenses and attaching invoices."
          action={
            <Link to="/reports/new" className={buttonClassName({ variant: "primary" })}>
              Create report
            </Link>
          }
        />
      ) : (
        <Card
          title="Recent reports"
          description="The most recently created travel expense reports."
          actions={
            <Link to="/reports" className="text-[13px] font-medium text-primary hover:text-primary-hover">
              View all reports
            </Link>
          }
        >
          <DataTable
            columns={recentColumns}
            data={recentReports}
            emptyTitle="No recent reports."
            emptyDescription="Create a report to see recent activity here."
          />
        </Card>
      )}

      <Card title="What needs attention" description="Current operational status for this workspace.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[8px] border border-border bg-app-bg px-4 py-4">
            <p className="text-[13px] font-medium text-text-primary">Open tasks</p>
            <p className="mt-2 text-[13px] text-text-secondary">
              {summary.pendingReview > 0
                ? `${summary.pendingReview} reports still need review or completion.`
                : "All reports are currently approved."}
            </p>
          </div>
          <div className="rounded-[8px] border border-border bg-app-bg px-4 py-4">
            <p className="text-[13px] font-medium text-text-primary">Invoice uploads</p>
            <p className="mt-2 text-[13px] text-text-secondary">
              {summary.invoicesUploaded > 0
                ? `${summary.invoicesUploaded} invoice records are available for validation and reporting.`
                : "No invoices have been uploaded yet."}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default DashboardPage;
