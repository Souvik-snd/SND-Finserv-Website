import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "crypto";

const need = (k: string) => { const v = process.env[k]; if (!v) throw new Error(`Missing env ${k}`); return v; };
export const cfg = {
  mock: process.env.MOCK_MODE === "true",
  secret: need("APP_SECRET"),
  redisUrl: need("REDIS_URL"),
  web: need("WEB_ORIGIN"),
};
if (cfg.mock && process.env.NODE_ENV === "production") throw new Error("MOCK_MODE is not allowed in production");
if (!cfg.mock) throw new Error("No live SMS, WhatsApp or data providers are implemented yet: set MOCK_MODE=true");

export const connection = { url: cfg.redisUrl, maxRetriesPerRequest: null };
export const hmac = (v: string) => createHmac("sha256", cfg.secret).update(v).digest("hex");
export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", Buffer.from(hmac("pan-key"), "hex"), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
}
export function decrypt(sealed: string) {
  const [iv, tag, data] = sealed.split(".").map((s) => Buffer.from(s, "base64"));
  const d = createDecipheriv("aes-256-gcm", Buffer.from(hmac("pan-key"), "hex"), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}
