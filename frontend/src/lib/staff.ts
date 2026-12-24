import { announceMockDebug } from "./mockDebug";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function staff<T = any>(path: string, method = "GET", body?: unknown): Promise<T> {
  const token = sessionStorage.getItem("snd-staff");
  const res = await fetch(`${BASE}/api/v1/${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    sessionStorage.removeItem("snd-staff");
    window.location.reload();
  }
  if (!res.ok) throw new Error([data.message ?? `Request failed (${res.status})`].flat().join(", "));
  announceMockDebug(data);
  return data;
}
export const field = "block w-full rounded-lg border border-solid border-line bg-white p-2 text-base text-navy";

export async function signOut(to: "/admin" | "/dsa" | "/portal") {
  await staff("auth/logout", "POST").catch(() => undefined);
  sessionStorage.removeItem("snd-staff");
  // A full load on purpose: it discards every piece of signed-in state.
  window.location.replace(to);
}
