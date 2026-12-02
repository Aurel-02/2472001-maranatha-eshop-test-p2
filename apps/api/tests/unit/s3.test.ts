import { describe, test, expect } from "bun:test";
import { createS3Presigner } from "../../src/lib/s3";
import type { Env } from "../../src/env";

const envDummy: Env = {
  adminPassword: "123",
  adminSessionSecret: "abc",
  shippingFlatFee: 10000,
  bankName: "BCA",
  bankAccountNumber: "1234567890",
  bankAccountHolder: "Toko Test",
  s3Bucket: "maranatha",
  s3Region: "us-east-1",
  s3Endpoint: "http://localhost:9000",
  s3PublicBaseUrl: "http://localhost:9000/maranatha",
  awsAccessKeyId: "minioadmin",
  awsSecretAccessKey: "minioadmin",
};

describe("s3 upload presigner", () => {
  test("tolak kalau bukan file gambar", async () => {
    const s3 = createS3Presigner(envDummy);

    await expect(
      s3.createPresignedUpload({
        filename: "dokumen.pdf",
        contentType: "application/pdf",
      })
    ).rejects.toThrow("INVALID_CONTENT_TYPE");
  });

  test("terima file gambar dan format key-nya products/<uuid>-<nama>", async () => {
    const s3 = createS3Presigner(envDummy);

    const result = await s3.createPresignedUpload({
      filename: "kaos.jpg",
      contentType: "image/jpeg",
    });

    expect(result.fields.key).toMatch(/^products\/[0-9a-f-]+-kaos\.jpg$/);
    expect(result.publicUrl).toBe(`http://localhost:9000/maranatha/${result.fields.key}`);
  });
});
