import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
export function hashPassword(p) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(p, salt, 64).toString("hex")}`;
}
export function verifyPassword(p, stored) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(scryptSync(p, salt, 64), Buffer.from(hash, "hex"));
}
