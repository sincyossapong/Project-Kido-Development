import { getFamilyProfiles } from "@/modules/family/service";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET() {
  try {
    const data = await getFamilyProfiles();
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
