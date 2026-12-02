import { describe, test, expect } from "bun:test";
import { generateOrderCode } from "../../src/lib/order-code";

describe("codeOrder", () => {
  test("formatnya ORD- diikuti 8 karakter", () => {
    const code = generateOrderCode();
    expect(code.startsWith("ORD-")).toBe(true);
    expect(code.length).toBe(12);
  });

  test("tidak ada huruf I, O, atau angka 0, 1 di kode acaknya", () => {
    for (let i = 0; i < 50; i++) {
      const code = generateOrderCode();
      const acak = code.slice(4); // ambil setelah "ORD-"

      expect(code).toMatch(/^ORD-[A-Z2-9]{8}$/);
      expect(acak.includes("I")).toBe(false);
      expect(acak.includes("O")).toBe(false);
      expect(acak.includes("0")).toBe(false);
      expect(acak.includes("1")).toBe(false);
    }
  });
});
