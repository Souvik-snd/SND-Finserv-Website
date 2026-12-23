import { announceMockDebug } from "./mockDebug";

const LOS = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const AI = process.env.NEXT_PUBLIC_AI_URL ?? "http://localhost:8000";

async function request<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const data = await res.json();
  announceMockDebug(data);
  return data as T;
}

export const api = {
  cms: () => request<{ company?: object; loanProducts?: { slug: string }[] }>(`${LOS}/api/v1/cms/content`),
  initiateLead: (body: object) => request<{ redirectUrl?: string; message?: string }>(`${LOS}/api/v1/los/leads/initiate`, body),
  chat: (message: string, sessionId: string) => request<{ reply: string }>(`${AI}/api/v1/ai/chat`, { message, sessionId }),
};
