import { NextRequest } from "next/server";
import { updateChildSchema } from "@/modules/family/schema";
import { deleteChildProfile, updateChildProfile } from "@/modules/family/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireParentSession();
    const { id } = await context.params;
    const input = updateChildSchema.parse(await req.json());
    const child = await updateChildProfile(session.familyId, id, input);
    return ok({ child });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireParentSession();
    const { id } = await context.params;
    await deleteChildProfile(session.familyId, id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
