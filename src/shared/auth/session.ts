import crypto from "crypto";
import { cookies } from "next/headers";

export type SessionRole = "PARENT" | "CHILD";

export interface KidoSession {
  familyId: string;
  role: SessionRole;
  childId?: string;
  issuedAt: number;
}

export const SESSION_COOKIE_NAME = "kido_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "kido-dev-fallback-secret-do-not-use-in-production"
  );
}

export function signSession(session: KidoSession): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): KidoSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as KidoSession;
    if (!parsed.familyId || (parsed.role !== "PARENT" && parsed.role !== "CHILD")) {
      return null;
    }
    if (parsed.role === "CHILD" && !parsed.childId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<KidoSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export async function setSessionCookie(session: Omit<KidoSession, "issuedAt">): Promise<void> {
  const cookieStore = await cookies();
  const token = signSession({ ...session, issuedAt: Date.now() });
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
