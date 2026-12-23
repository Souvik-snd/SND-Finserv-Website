import { cfg } from "./config";

/** Returns OTP details only in test mode; otherwise adds nothing to the response. */
export const mockDebug = (otp: string, magicLink: string | null = null) =>
  cfg.mock ? { mockDebug: { otp, magicLink } } : {};
