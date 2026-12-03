import { NextRequest } from "next/server";
import { approveActivitySchema } from "@/modules/activities/schema";
import { approveActivity } from "@/modules/activities/service";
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
    const { scoreLabel } = approveActivitySchema.parse(raw);

    const result = await approveActivity(session.familyId, id, scoreLabel);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
