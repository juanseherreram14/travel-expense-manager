import { apiFetch } from "./api";

export function createReport(payload, token) {
  return apiFetch(
    "/api/reports",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function getReports(token) {
  return apiFetch("/api/reports", {}, token);
}

export function getReport(reportId, token) {
  return apiFetch(`/api/reports/${reportId}`, {}, token);
}

export function updateReport(reportId, payload, token) {
  return apiFetch(
    `/api/reports/${reportId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function deleteReport(reportId, token) {
  return apiFetch(
    `/api/reports/${reportId}`,
    {
      method: "DELETE",
    },
    token,
  );
}

export function getReportSummary(reportId, token) {
  return apiFetch(`/api/reports/${reportId}/summary`, {}, token);
}
