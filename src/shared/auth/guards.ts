import { forbidden, unauthorized } from "@/shared/http/errors";
import { getSession, type KidoSession } from "./session";

export async function requireSession(): Promise<KidoSession> {
  const session = await getSession();
  if (!session) {
    throw unauthorized("Please select a profile or unlock Parent Mode.");
  }
  return session;
}

export async function requireParentSession(): Promise<KidoSession> {
  const session = await requireSession();
  if (session.role !== "PARENT") {
    throw forbidden("This action requires Parent Mode.");
  }
  return session;
}

export async function requireChildSession(): Promise<KidoSession & { childId: string }> {
  const session = await requireSession();
  if (session.role !== "CHILD" || !session.childId) {
    throw forbidden("This action requires an active child profile.");
  }
  return session as KidoSession & { childId: string };
}
