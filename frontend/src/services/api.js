const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export async function apiFetch(path, options = {}, token) {
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const errorMessage = payload?.error || "Unexpected request error.";
    throw new Error(errorMessage);
  }

  return payload;
}
