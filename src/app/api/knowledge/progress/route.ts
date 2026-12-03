import { NextRequest } from "next/server";
import { setChildSubjectLevelSchema } from "@/modules/knowledge/schema";
import {
  getChildKnowledgeRoadmaps,
  setChildSubjectLevel,
} from "@/modules/knowledge/service";
import { requireParentSession, requireSession } from "@/shared/auth/guards";
import { forbidden } from "@/shared/http/errors";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const requestedChildId = req.nextUrl.searchParams.get("childId");
    const childId =
      session.role === "CHILD" ? session.childId! : requestedChildId;

    if (!childId) {
      throw forbidden("childId is required.");
    }

    const roadmaps = await getChildKnowledgeRoadmaps(childId);
    return ok({ roadmaps });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireParentSession();
    const input = setChildSubjectLevelSchema.parse(await req.json());
    const progress = await setChildSubjectLevel(
      session.familyId,
      input.childId,
      input.subjectId,
      input.targetLevel
    );
    return ok({ progress });
  } catch (error) {
    return handleApiError(error);
  }
}
