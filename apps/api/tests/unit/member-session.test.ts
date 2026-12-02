import { describe, test, expect } from "bun:test";
import { Hono } from "hono";
import {
  MEMBER_COOKIE,
  memberToken,
  memberIdFromCookie,
} from "../../src/lib/member-session";
import type { Env } from "../../src/env";

const envTest = {
  adminSessionSecret: "secretMember",
} as Env;

describe("member session", () => {
  test("memberToken hasilnya konsisten", () => {
    const token1 = memberToken("rahasia-member", 3);
    const token2 = memberToken("rahasia-member", 3);
    expect(token1).toBe(token2);
    expect(memberToken("rahasia-member", 4)).not.toBe(token1);
  });

  test("member id dari cookie yang valid", async () => {
    const app = new Hono();
    app.get("/cek", (c) => {
      const id = memberIdFromCookie(c, envTest);
      return c.json({ id });
    });

    const cookieVal = memberToken(envTest.adminSessionSecret, 12);
    const res = await app.request("/cek", {
      headers: {
        Cookie: `${MEMBER_COOKIE}=${cookieVal}`,
      },
    });
    const body = (await res.json()) as { id: number | null };
    expect(body.id).toBe(12);
  });

  test("return null kalau tidak ada cookie atau cookie salah", async () => {
    const app = new Hono();
    app.get("/cek", (c) => {
      const id = memberIdFromCookie(c, envTest);
      return c.json({ id });
    });

    const res1 = await app.request("/cek");
    const body1 = (await res1.json()) as { id: number | null };
    expect(body1.id).toBeNull();

    const res2 = await app.request("/cek", {
      headers: {
        Cookie: `${MEMBER_COOKIE}=token-asal`,
      },
    });
    const body2 = (await res2.json()) as { id: number | null };
    expect(body2.id).toBeNull();
  });
});
