import crypto from "crypto";
import sanitizeHtml from "sanitize-html";
import logger from "./logger.js";

const REQUIRED_KEY_LENGTH = 32; // bytes for AES-256
const ENC_ALGO = "aes-256-gcm";
let cachedKey = null;

function getKey() {
  if (cachedKey !== null) return cachedKey;
  const raw = process.env.DATA_ENCRYPTION_KEY;
  if (!raw) {
    logger.warn(
      "DATA_ENCRYPTION_KEY missing; sensitive fields will be stored in plaintext"
    );
    cachedKey = undefined;
    return cachedKey;
  }
  const buffer = Buffer.from(raw, raw.length === 64 ? "hex" : "utf8");
  if (buffer.length !== REQUIRED_KEY_LENGTH) {
    logger.error(
      "DATA_ENCRYPTION_KEY must be 32 bytes (64 hex chars) for AES-256-GCM"
    );
    cachedKey = undefined;
    return cachedKey;
  }
  cachedKey = buffer;
  return cachedKey;
}

export function encryptField(value) {
  if (value === undefined || value === null || value === "") return value;
  const key = getKey();
  if (!key) return value;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ENC_ALGO, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(String(value), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptField(payload) {
  if (!payload) return payload;
  const key = getKey();
  if (!key) return payload;
  const buffer = Buffer.from(payload, "base64");
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const text = buffer.subarray(28);
  const decipher = crypto.createDecipheriv(ENC_ALGO, key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(text), decipher.final()]);
  return decrypted.toString("utf8");
}

export function sanitizeInput(value) {
  if (typeof value !== "string") return value;
  const clean = sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  });
  return clean.replace(/\s+/g, " ").trim();
}
