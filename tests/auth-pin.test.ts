import { describe, expect, it } from "vitest";
import { hashPin, verifyPin } from "@/shared/auth/pin";
import { signSession, verifySessionToken } from "@/shared/auth/session";

describe("PIN Hashing & Signed Session Security", () => {
  it("hashes and verifies 4-digit Parent PIN securely", () => {
    const hashed = hashPin("1234");
    expect(hashed).not.toContain("1234");
    expect(verifyPin("1234", hashed)).toBe(true);
    expect(verifyPin("9999", hashed)).toBe(false);
    expect(verifyPin("1234", "malformed")).toBe(false);
  });

  it("signs and verifies session cookies and rejects tampered tokens", () => {
    const token = signSession({
      familyId: "fam_123",
      role: "PARENT",
      issuedAt: Date.now(),
    });
    const verified = verifySessionToken(token);
    expect(verified?.role).toBe("PARENT");
    expect(verified?.familyId).toBe("fam_123");

    // Tamper with payload
    const [payload, sig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ familyId: "fam_other", role: "PARENT", issuedAt: Date.now() })
    ).toString("base64url");
    expect(verifySessionToken(`${forgedPayload}.${sig}`)).toBeNull();
    expect(verifySessionToken(`${payload}.invalid-sig`)).toBeNull();
  });
});
