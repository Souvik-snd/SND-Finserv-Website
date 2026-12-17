const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  "",
);
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== "false";

export async function apiRequest(
  path,
  { method = "GET", body, headers = {}, signal } = {},
) {
  if (!API_BASE_URL) {
    if (DEMO_MODE)
      return {
        success: true,
        demo: true,
        message:
          "",
      };
    throw new Error(
      "Something went wrong.",
    );
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    signal,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}
