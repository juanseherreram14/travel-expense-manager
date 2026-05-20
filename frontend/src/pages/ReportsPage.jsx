import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Button, { buttonClassName } from "../components/Button";
import Card from "../components/Card";
import DataTable from "../components/DataTable";
import Input from "../components/Input";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../hooks/useAuth";
import { getReports } from "../services/reportService";
import { formatDate } from "../utils/formatters";

function ReportsPage() {
  const { token } = useAuth();
  const [reports, setReports] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadReports() {
      try {
        const response = await getReports(token);
        if (!ignore) {
          setReports(response.reports);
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

    loadReports();
    return () => {
      ignore = true;
    };
  }, [token]);

  const filteredReports = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return reports;
    }
    return reports.filter((report) =>
      [report.title, report.destination, report.employee_name, report.department]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalized)),
    );
  }, [query, reports]);

  const columns = [
    {
      key: "title",
      header: "Report",
      render: (report) => (
        <div>
          <p className="font-medium text-text-primary">{report.title}</p>
          <p className="text-[12px] text-text-muted">{report.employee_name || "Employee not specified"}</p>
        </div>
      ),
    },
    { key: "department", header: "Department", render: (report) => report.department || "Not specified" },
    { key: "destination", header: "Destination" },
    {
      key: "dates",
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
      header: "Actions",
      align: "right",
      render: (report) => (
        <div className="flex justify-end gap-2">
          <Link
            to={`/reports/${report.id}`}
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Open
          </Link>
          <Link
            to={`/reports/${report.id}/upload`}
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Add invoice
          </Link>
        </div>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading reports..." />;
  }

  return (
    <div className="space-y-5">
      {error ? (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      ) : null}

      <Card
        title="Reports"
        description="View, search, and open travel expense reports."
        actions={
          <Link to="/reports/new" className={buttonClassName({ variant: "primary" })}>
            Create report
          </Link>
        }
      >
        <div className="max-w-sm">
          <Input
            label="Search reports"
            name="search_reports"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, employee, department, or destination"
          />
        </div>
        <div className="mt-4">
          <DataTable
            columns={columns}
            data={filteredReports}
            emptyTitle="No reports found."
            emptyDescription="Create a report to start registering travel expenses."
          />
        </div>
      </Card>
    </div>
  );
}

export default ReportsPage;
