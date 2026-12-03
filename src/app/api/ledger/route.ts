import { NextRequest } from "next/server";
import {
  listChildTransactions,
  listFamilyTransactions,
} from "@/modules/ledger/service";
import { requireSession } from "@/shared/auth/guards";
import { handleApiError, ok } from "@/shared/http/response";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const childIdParam = req.nextUrl.searchParams.get("childId");

    if (session.role === "CHILD") {
      const transactions = await listChildTransactions(session.childId!);
      return ok({ transactions });
    }

    if (childIdParam) {
      const transactions = await listChildTransactions(childIdParam);
      return ok({ transactions });
    }

    const transactions = await listFamilyTransactions(session.familyId);
    return ok({ transactions });
  } catch (error) {
    return handleApiError(error);
  }
}
