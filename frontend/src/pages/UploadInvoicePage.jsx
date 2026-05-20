import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FileUploadBox from "../components/FileUploadBox";
import LoadingSpinner from "../components/LoadingSpinner";
import { buttonClassName } from "../components/Button";
import { useAuth } from "../hooks/useAuth";
import { uploadInvoice } from "../services/invoiceService";
import { getReport } from "../services/reportService";

function UploadInvoicePage() {
  const { reportId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadReport() {
      try {
        const response = await getReport(reportId, token);
        if (!ignore) {
          setReport(response.report);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(requestError.message);
        }
      } finally {
        if (!ignore) {
          setLoadingReport(false);
        }
      }
    }

    loadReport();
    return () => {
      ignore = true;
    };
  }, [reportId, token]);

  async function handleUpload(file) {
    setUploading(true);
    setError("");
    try {
      const response = await uploadInvoice(reportId, file, token);
      navigate(`/reports/${reportId}/invoices/${response.invoice.id}/review`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  }

  if (loadingReport) {
    return <LoadingSpinner label="Loading report details..." />;
  }

  if (!report) {
    return (
      <EmptyState
        title="Report not available"
        description={error || "The requested report could not be loaded."}
        action={
          <Link to="/dashboard" className={buttonClassName({ variant: "primary" })}>
            Return to dashboard
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="app-page-title">Upload Invoice / Receipt</h1>
          <p className="mt-1 text-[14px] text-text-secondary">
            Add a new file to the selected expense report and review the extracted data before saving.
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

      <Card
        title={report.title}
        description={`Destination: ${report.destination} • Travel dates: ${report.start_date} to ${report.end_date}`}
      >
        <FileUploadBox onUpload={handleUpload} loading={uploading} error={error} />
      </Card>

      <Card title="Before you upload" description="Help reduce review time by checking these points first.">
        <ul className="space-y-2 text-[13px] text-text-secondary">
          <li>The document should show the supplier, invoice date, and total amount clearly.</li>
          <li>Use the original PDF or a readable image whenever possible.</li>
          <li>Review required fields after upload before marking the invoice as reviewed.</li>
        </ul>
      </Card>
    </div>
  );
}

export default UploadInvoicePage;
