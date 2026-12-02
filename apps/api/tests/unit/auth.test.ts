import { describe, test, expect } from "bun:test";
import { adminToken, adminPasswordMatches } from "../../src/lib/auth";

describe("authAdmin", () => {
  test("token & secret sama", () => {
    const t1 = adminToken("secretKey");
    const t2 = adminToken("secretKey");
    expect(t1).toBe(t2);
  });

  test("token & secret-nya beda", () => {
    const t1 = adminToken("kunciKe1");
    const t2 = adminToken("kunciKe2");
    expect(t1).not.toBe(t2);
  });

  test("password = true", () => {
    expect(adminPasswordMatches("admin123", "admin123")).toBe(true);
  });

  test("password != false", () => {
    expect(adminPasswordMatches("admin111", "admin222")).toBe(false);
  });

  test("panjang password beda tetap aman dan return false", () => {
    expect(adminPasswordMatches("cobabc", "admin333")).toBe(false);
    expect(adminPasswordMatches("passwordPanjang", "admin123")).toBe(false);
  });
});
