import { listSubjectsWithLevels } from "@/modules/knowledge/service";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET() {
  try {
    const subjects = await listSubjectsWithLevels();
    return ok({ subjects });
  } catch (error) {
    return handleApiError(error);
  }
}
