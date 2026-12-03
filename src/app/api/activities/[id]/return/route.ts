import { NextRequest } from "next/server";
import { returnActivityToChild } from "@/modules/activities/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireParentSession();
    const { id } = await context.params;
    const activity = await returnActivityToChild(session.familyId, id);
    return ok({ activity });
  } catch (error) {
    return handleApiError(error);
  }
}
