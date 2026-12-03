import { NextRequest } from "next/server";
import { deleteActivity } from "@/modules/activities/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireParentSession();
    const { id } = await context.params;
    await deleteActivity(session.familyId, id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
