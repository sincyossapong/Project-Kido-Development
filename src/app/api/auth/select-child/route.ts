import { NextRequest } from "next/server";
import { selectChildSchema } from "@/modules/family/schema";
import { setSessionCookie } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";
import { notFound } from "@/shared/http/errors";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { childId } = selectChildSchema.parse(body);

    const child = await getPrisma().child.findUnique({
      where: { id: childId },
      select: { id: true, familyId: true, name: true, grade: true, avatarKey: true },
    });
    if (!child) throw notFound("Child profile not found.");

    await setSessionCookie({
      familyId: child.familyId,
      role: "CHILD",
      childId: child.id,
    });

    return ok({ role: "CHILD", child });
  } catch (error) {
    return handleApiError(error);
  }
}
