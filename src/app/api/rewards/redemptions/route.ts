import { NextRequest } from "next/server";
import { listRedemptions } from "@/modules/rewards/service";
import { requireSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const status = req.nextUrl.searchParams.get("status") || undefined;
    const childId =
      session.role === "CHILD"
        ? session.childId!
        : req.nextUrl.searchParams.get("childId") || undefined;

    const redemptions = await listRedemptions({
      familyId: session.familyId,
      childId,
      status,
    });
    return ok({ redemptions });
  } catch (error) {
    return handleApiError(error);
  }
}
