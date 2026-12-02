import { describe, test, expect } from "bun:test";
import { createOrderSchema } from "shared";

describe("createOrderSchema", () => {
  test("data order yang benar harus lolos", () => {
    const cek = createOrderSchema.safeParse({
      customerName: "Aurel",
      customerEmail: "aurel@gmail.com",
      customerPhone: "08123456789",
      shippingAddress: "Jl. Surya Sumantri No. 65 Bandung",
      items: [{ productId: 1, qty: 2 }],
    });

    expect(cek.success).toBe(true);
  });

  test("email ngasal harus gagal", () => {
    const cek = createOrderSchema.safeParse({
      customerName: "Aurel",
      customerEmail: "bukanemail",
      customerPhone: "08123456789",
      shippingAddress: "Jl. Surya Sumantri No. 65 Bandung",
      items: [{ productId: 1, qty: 1 }],
    });

    expect(cek.success).toBe(false);
  });

  test("qty lebih dari 99 harus gagal", () => {
    const cek = createOrderSchema.safeParse({
      customerName: "Aurel",
      customerEmail: "aurel@gmail.com",
      customerPhone: "08123456789",
      shippingAddress: "Jl. Surya Sumantri No. 65 Bandung",
      items: [{ productId: 1, qty: 100 }],
    });

    expect(cek.success).toBe(false);
  });

  test("alamat kurang dari 10 huruf harus gagal", () => {
    const cek = createOrderSchema.safeParse({
      customerName: "Aurel",
      customerEmail: "aurel@gmail.com",
      customerPhone: "08123456789",
      shippingAddress: "Bandung",
      items: [{ productId: 1, qty: 1 }],
    });

    expect(cek.success).toBe(false);
  });

  test("field harga dari client harus otomatis dibuang", () => {
    const hasil = createOrderSchema.parse({
      customerName: "Aurel",
      customerEmail: "aurel@gmail.com",
      customerPhone: "08123456789",
      shippingAddress: "Jl. Surya Sumantri No. 65 Bandung",
      items: [{ productId: 1, qty: 1 }],
      price: 500,
      total: 500,
    });

    expect("price" in hasil).toBe(false);
    expect("total" in hasil).toBe(false);
  });
});
