import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// The role cookie used to hold the bare role ("admin"), so anyone could set it
// in their browser and become an admin. It now holds "<role>.<expiry>.<hmac>",
// signed with AUTH_SECRET (the same secret NextAuth uses), and every server-side
// role check goes through verifyRole()/getRole() below.
//
// nlec_role_pub stays unsigned on purpose: it's only for client-side display
// and must never be trusted on the server.

export type Role = "admin" | "viewer" | "guest";
const ROLES: Role[] = ["admin", "viewer", "guest"];

export const ROLE_COOKIE = "nlec_role";
export const ROLE_TTL_SECONDS = 60 * 60 * 8; // 8 hours, as before for access codes

function secret(): string {
  const s = process.env.AUTH_SECRET;
  // Fail closed: without a secret nothing can be signed or verified.
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function signRole(role: Role): string {
  const exp = Math.floor(Date.now() / 1000) + ROLE_TTL_SECONDS;
  const payload = `${role}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyRole(value: string | undefined): Role | null {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [role, expStr, sig] = parts;
  if (!ROLES.includes(role as Role)) return null;

  const exp = Number(expStr);
  if (!Number.isInteger(exp) || exp < Date.now() / 1000) return null;

  let expected: string;
  try {
    expected = sign(`${role}.${expStr}`);
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  // Constant-time compare so the signature can't be guessed byte by byte.
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  return role as Role;
}

// For server components and route handlers.
export async function getRole(): Promise<Role | null> {
  const jar = await cookies();
  return verifyRole(jar.get(ROLE_COOKIE)?.value);
}

export async function hasRole(...allowed: Role[]): Promise<boolean> {
  const role = await getRole();
  return role !== null && allowed.includes(role);
}
