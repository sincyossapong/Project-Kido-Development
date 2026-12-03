import { NextRequest } from "next/server";
import { unlockParentSchema } from "@/modules/family/schema";
import { verifyFamilyParentPin } from "@/modules/family/service";
import { setSessionCookie } from "@/shared/auth/session";
import { handleApiError, ok } from "@/shared/http/response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { familyId, pin } = unlockParentSchema.parse(body);
    const family = await verifyFamilyParentPin(pin, familyId);

    await setSessionCookie({
      familyId: family.id,
      role: "PARENT",
    });

    return ok({ role: "PARENT", family: { id: family.id, name: family.name } });
  } catch (error) {
    return handleApiError(error);
  }
}
