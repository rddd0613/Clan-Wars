import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const DEVICE_COOKIE = "clan_wars_device";

function sign(id: string) {
  const secret = process.env.DEVICE_COOKIE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("DEVICE_COOKIE_SECRET must be at least 32 characters long");
  }
  return createHmac("sha256", secret).update(id).digest("hex");
}

export function createDeviceToken() {
  const id = randomUUID();
  return `${id}.${sign(id)}`;
}

export function hashDeviceToken(token: string | undefined) {
  const [id, signature] = token?.split(".") ?? [];
  if (!id || !signature) return null;

  const expected = Buffer.from(sign(id));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }
  return createHash("sha256").update(id).digest("hex");
}
