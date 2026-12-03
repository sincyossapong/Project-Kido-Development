import { NextRequest } from "next/server";
import { createChildSchema } from "@/modules/family/schema";
import { createChildProfile } from "@/modules/family/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(req: NextRequest) {
  try {
    const session = await requireParentSession();
    const input = createChildSchema.parse(await req.json());
    const child = await createChildProfile(session.familyId, input);
    return ok({ child }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
