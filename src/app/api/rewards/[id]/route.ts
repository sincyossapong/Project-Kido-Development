import { NextRequest } from "next/server";
import { updateRewardSchema } from "@/modules/rewards/schema";
import { deleteReward, updateReward } from "@/modules/rewards/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireParentSession();
    const { id } = await context.params;
    const input = updateRewardSchema.parse(await req.json());
    const reward = await updateReward(session.familyId, id, input);
    return ok({ reward });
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
    await deleteReward(session.familyId, id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
