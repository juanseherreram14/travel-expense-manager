import { getApiBaseUrl } from "../services/api";

export function formatCurrency(value, currency = "USD") {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "N/A";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Number(value));
}

export function formatDate(value) {
  if (!value) {
    return "Not available";
  }
  return new Date(`${value}T00:00:00`).toLocaleDateString();
}

export function toAbsoluteFileUrl(relativePath) {
  if (!relativePath) {
    return "";
  }
  return `${getApiBaseUrl()}${relativePath}`;
}
