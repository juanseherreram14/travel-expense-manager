import { apiFetch } from "./api";

export function getCategories(token) {
  return apiFetch("/api/categories", {}, token);
}
