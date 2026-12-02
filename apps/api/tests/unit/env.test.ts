import { describe, test, expect, afterEach } from "bun:test";
import { envFromProcess } from "../../src/env";

const envAwal = { ...process.env };

function setEnvLengkap() {
  process.env.ADMIN_PASSWORD = "pass";
  process.env.ADMIN_SESSION_SECRET = "secret";
  process.env.BANK_NAME = "BCA";
  process.env.BANK_ACCOUNT_NUMBER = "123456";
  process.env.BANK_ACCOUNT_HOLDER = "Maranatha";
  process.env.S3_BUCKET = "maranatha";
  process.env.S3_PUBLIC_BASE_URL = "http://localhost:9000/maranatha";
  process.env.S3_ACCESS_KEY_ID = "minioadmin";
  process.env.S3_SECRET_ACCESS_KEY = "minioadmin";
}

afterEach(() => {
  process.env = { ...envAwal };
});

describe("envFromProcess", () => {
  test("env lengkap harusnya jalan dan balikin objek Env", () => {
    setEnvLengkap();
    const env = envFromProcess();

    expect(env.adminPassword).toBe("pass");
    expect(env.bankName).toBe("BCA");
    expect(env.s3Bucket).toBe("maranatha");
  });

  test("error kalau ADMIN_PASSWORD tidak diisi", () => {
    setEnvLengkap();
    delete process.env.ADMIN_PASSWORD;

    expect(() => envFromProcess()).toThrow("env ADMIN_PASSWORD is required");
  });

  test("error kalau BANK_NAME tidak diisi", () => {
    setEnvLengkap();
    delete process.env.BANK_NAME;

    expect(() => envFromProcess()).toThrow("env BANK_NAME is required");
  });

  test("error kalau S3_BUCKET tidak diisi", () => {
    setEnvLengkap();
    delete process.env.S3_BUCKET;

    expect(() => envFromProcess()).toThrow("env S3_BUCKET is required");
  });
});
