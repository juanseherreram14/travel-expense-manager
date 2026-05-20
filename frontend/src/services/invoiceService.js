import { apiFetch } from "./api";

export function uploadInvoice(reportId, file, token) {
  const formData = new FormData();
  formData.append("file", file);

  return apiFetch(
    `/api/reports/${reportId}/invoices`,
    {
      method: "POST",
      body: formData,
    },
    token,
  );
}

export function getInvoice(invoiceId, token) {
  return apiFetch(`/api/invoices/${invoiceId}`, {}, token);
}

export function updateInvoice(invoiceId, payload, token) {
  return apiFetch(
    `/api/invoices/${invoiceId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function deleteInvoice(invoiceId, token) {
  return apiFetch(
    `/api/invoices/${invoiceId}`,
    {
      method: "DELETE",
    },
    token,
  );
}

export function getInvoiceHistory(token) {
  return apiFetch("/api/invoices", {}, token);
}
