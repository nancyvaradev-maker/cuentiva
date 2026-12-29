import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

function digest(secret: string) {
  return createHash("sha256").update(secret).digest();
}

function currentSecret() {
  if (process.env.ARCA_SECRET) return process.env.ARCA_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Falta ARCA_SECRET para cifrar certificados y tickets.");
  }
  return process.env.AUTH_SECRET || "cuadre-dev-secret-change-me";
}

function legacySecrets() {
  return [process.env.AUTH_SECRET, "cuadre-dev-secret-change-me"].filter(
    (value, index, list): value is string => Boolean(value) && list.indexOf(value) === index,
  );
}

function encryptWith(secret: string, plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", digest(secret), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64");
}

function decryptWith(secret: string, payload: string) {
  const buffer = Buffer.from(payload, "base64");
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const encrypted = buffer.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", digest(secret), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export function encryptSecret(plain: string): string {
  return encryptWith(currentSecret(), plain);
}

export function decryptSecret(payload: string): string {
  const candidates = [currentSecret(), ...legacySecrets()];
  let lastError: unknown;
  for (const secret of candidates) {
    try {
      return decryptWith(secret, payload);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("No pude leer el secreto cifrado.");
}
