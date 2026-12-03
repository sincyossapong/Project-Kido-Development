import { NextRequest } from "next/server";
import { submitActivitySchema } from "@/modules/activities/schema";
import { submitActivity } from "@/modules/activities/service";
import { requireChildSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireChildSession();
    const { id } = await context.params;
    const raw = await req.json().catch(() => ({}));
    const { submissionNote } = submitActivitySchema.parse(raw);

    const activity = await submitActivity(
      session.familyId,
      session.childId,
      id,
      submissionNote
    );
    return ok({ activity });
  } catch (error) {
    return handleApiError(error);
  }
}
