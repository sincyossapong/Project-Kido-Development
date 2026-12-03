import { NextRequest } from "next/server";
import { requestRewardExchange } from "@/modules/rewards/service";
import { requireChildSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireChildSession();
    const { id } = await context.params;
    const result = await requestRewardExchange(
      session.familyId,
      session.childId,
      id
    );
    return ok(result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
