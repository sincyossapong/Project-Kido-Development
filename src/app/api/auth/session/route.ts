import { clearSessionCookie, getSession } from "@/shared/auth/session";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET() {
  try {
    const session = await getSession();
    return ok({ session });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    await clearSessionCookie();
    return ok({ loggedOut: true });
  } catch (error) {
    return handleApiError(error);
  }
}
