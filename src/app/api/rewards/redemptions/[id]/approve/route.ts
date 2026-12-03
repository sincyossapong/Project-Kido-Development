import { NextRequest } from "next/server";
import { reviewRedemptionSchema } from "@/modules/rewards/schema";
import { approveRedemption } from "@/modules/rewards/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireParentSession();
    const { id } = await context.params;
    const raw = await req.json().catch(() => ({}));
    const { parentNote } = reviewRedemptionSchema.parse(raw);

    const redemption = await approveRedemption(session.familyId, id, parentNote);
    return ok({ redemption });
  } catch (error) {
    return handleApiError(error);
  }
}
