import { NextRequest } from "next/server";
import { updatePinSchema } from "@/modules/family/schema";
import { updateParentPin } from "@/modules/family/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireParentSession();
    const { currentPin, newPin } = updatePinSchema.parse(await req.json());
    await updateParentPin(session.familyId, currentPin, newPin);
    return ok({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
