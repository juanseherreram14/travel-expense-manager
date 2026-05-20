import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Button, { buttonClassName } from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import { useAuth } from "../hooks/useAuth";
import { createReport, getReport, updateReport } from "../services/reportService";
import LoadingSpinner from "../components/LoadingSpinner";
import Select from "../components/Select";
import Textarea from "../components/Textarea";

const initialForm = {
  title: "",
  employee_name: "",
  department: "",
  currency: "USD",
  trip_purpose: "",
  destination: "",
  start_date: "",
  end_date: "",
  status: "Draft",
  notes: "",
};

function CreateReportPage() {
  const { reportId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({
    ...initialForm,
    employee_name: user?.name || "",
  }));
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(Boolean(reportId));

  useEffect(() => {
    if (!reportId && user?.name) {
      setForm((current) => ({
        ...current,
        employee_name: current.employee_name || user.name,
      }));
    }
  }, [reportId, user]);

  useEffect(() => {
    if (!reportId) {
      return;
    }

    let ignore = false;

    async function loadReport() {
      try {
        const response = await getReport(reportId, token);
        if (!ignore) {
          const report = response.report;
          setForm({
            title: report.title,
            employee_name: report.employee_name || "",
            department: report.department || "",
            currency: report.currency || "USD",
            trip_purpose: report.trip_purpose,
            destination: report.destination,
            start_date: report.start_date,
            end_date: report.end_date,
            status: report.status,
            notes: report.notes || "",
          });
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

    loadReport();
    return () => {
      ignore = true;
    };
  }, [reportId, token]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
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

  function validateForm(values) {
    const nextErrors = {};
    const requiredFields = {
      title: "Report title is required.",
      employee_name: "Employee name is required.",
      department: "Department is required.",
      destination: "Travel destination is required.",
      start_date: "Start date is required.",
      end_date: "End date is required.",
      currency: "Currency is required.",
      trip_purpose: "Business purpose is required.",
    };

    Object.entries(requiredFields).forEach(([fieldName, message]) => {
      if (!values[fieldName]) {
        nextErrors[fieldName] = message;
      }
    });

    if (values.start_date && values.end_date && values.end_date < values.start_date) {
      nextErrors.end_date = "End date must be on or after the start date.";
    }

    return nextErrors;
  }

  async function submitWithStatus(nextStatus) {
    setSaving(true);
    setError("");
    const nextValues = { ...form, status: nextStatus };
    const validationErrors = validateForm(nextValues);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError("Review the required fields before saving the report.");
      setSaving(false);
      return;
    }

    try {
      const response = reportId
        ? await updateReport(reportId, nextValues, token)
        : await createReport(nextValues, token);
      navigate(`/reports/${response.report.id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitWithStatus(reportId ? form.status : "Submitted");
  }

  if (loading) {
    return <LoadingSpinner label="Loading report form..." />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="app-page-title">
          {reportId ? "Edit Expense Report" : "Create Expense Report"}
        </h1>
        <p className="mt-1 text-[14px] text-text-secondary">
          Enter the travel details first, then attach invoices to complete the report.
        </p>
      </div>

      {error ? (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      ) : null}

      <Card title="Report details" description="Fields marked with * are required.">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Input
                label="Report title"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                error={fieldErrors.title}
              />
            </div>
            <Input
              label="Employee name"
              name="employee_name"
              value={form.employee_name}
              onChange={handleChange}
              required
              error={fieldErrors.employee_name}
              helperText="Use the employee name that should appear on the report."
            />
            <Input
              label="Department"
              name="department"
              value={form.department}
              onChange={handleChange}
              required
              error={fieldErrors.department}
            />
            <Input
              label="Travel destination"
              name="destination"
              value={form.destination}
              onChange={handleChange}
              required
              error={fieldErrors.destination}
            />
            <Select
              label="Currency"
              name="currency"
              value={form.currency}
              onChange={handleChange}
              required
              error={fieldErrors.currency}
              options={[
                { value: "USD", label: "USD" },
                { value: "EUR", label: "EUR" },
                { value: "COP", label: "COP" },
                { value: "PEN", label: "PEN" },
              ]}
              placeholder="Select currency"
            />
            <Input
              label="Start date"
              name="start_date"
              type="date"
              value={form.start_date}
              onChange={handleChange}
              required
              error={fieldErrors.start_date}
            />
            <Input
              label="End date"
              name="end_date"
              type="date"
              value={form.end_date}
              onChange={handleChange}
              required
              error={fieldErrors.end_date}
            />
            <div className="md:col-span-2">
              <Textarea
                label="Business purpose"
                name="trip_purpose"
                value={form.trip_purpose}
                onChange={handleChange}
                rows={3}
                required
                error={fieldErrors.trip_purpose}
                helperText="Example: Client meetings, software implementation visit, or conference attendance."
              />
            </div>
            <div className="md:col-span-2">
              <Textarea
                label="Additional notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                helperText="Optional internal note for the report reviewer."
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
            <div className="flex gap-3">
              <Link
                to={reportId ? `/reports/${reportId}` : "/dashboard"}
                className={buttonClassName({ variant: "secondary" })}
              >
                Cancel
              </Link>
              <Button
                type="button"
                variant="secondary"
                disabled={saving}
                onClick={() => submitWithStatus("Draft")}
              >
                Save draft
              </Button>
            </div>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving report..." : reportId ? "Save changes" : "Create report"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default CreateReportPage;
