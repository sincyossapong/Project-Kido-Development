import { NextRequest } from "next/server";
import { adjustTokensSchema } from "@/modules/family/schema";
import { adjustChildTokens } from "@/modules/family/service";
import { requireParentSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(req: NextRequest) {
  try {
    const session = await requireParentSession();
    const input = adjustTokensSchema.parse(await req.json());
    const result = await adjustChildTokens(session.familyId, input);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
