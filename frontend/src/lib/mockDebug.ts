export type MockDebug = { otp: string; magicLink: string | null };

export function announceMockDebug(data: unknown) {
  const detail = (data as { mockDebug?: MockDebug } | null)?.mockDebug;
  if (detail) window.dispatchEvent(new CustomEvent("snd:mock-debug", { detail }));
}
