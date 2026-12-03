import { NextRequest } from "next/server";
import { createActivitySchema } from "@/modules/activities/schema";
import { createActivities, listActivities } from "@/modules/activities/service";
import { requireParentSession, requireSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const params = req.nextUrl.searchParams;
    const type = params.get("type") || undefined;
    const status = params.get("status") || undefined;
    const childId =
      session.role === "CHILD"
        ? session.childId!
        : params.get("childId") || undefined;

    const activities = await listActivities({
      familyId: session.familyId,
      childId,
      type,
      status,
    });
    return ok({ activities });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireParentSession();
    const input = createActivitySchema.parse(await req.json());
    const activities = await createActivities(session.familyId, input);
    return ok({ activities }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
