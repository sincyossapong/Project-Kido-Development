import { NextRequest } from "next/server";
import { createRewardSchema } from "@/modules/rewards/schema";
import { createReward, listRewards } from "@/modules/rewards/service";
import { requireParentSession, requireSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET() {
  try {
    const session = await requireSession();
    const rewards = await listRewards(session.familyId, {
      onlyActive: session.role === "CHILD",
    });
    return ok({ rewards });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireParentSession();
    const input = createRewardSchema.parse(await req.json());
    const reward = await createReward(session.familyId, input);
    return ok({ reward }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
