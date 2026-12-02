# Dokumentasi Testing — Maranatha
## Daftar Test yang Ada

| File / Lokasi | Yang Dites | Jenis | Butuh DB / Jaringan? |
|---|---|---|---|
| `apps/api/tests/unit/*.test.ts` | Fungsi kecil yang berdiri sendiri (`order-code`, `auth`, `member-session`, `s3`, `env`, `shared`) | Unit | Tidak |
| `apps/api/tests/db.test.ts` | Cek skema tabel, 8 produk awal hasil seed, kode order unik, dan akun demo | Integration | Ya, MySQL port `3308` |
| `apps/api/tests/products.test.ts` | Endpoint produk (`GET /api/products`, detail produk, `/health`) | Integration | Ya, MySQL port `3308` |
| `apps/api/tests/orders.test.ts` | Alur bikin order (`POST /api/orders`), lihat detail order, dan cek stok | Integration | Ya, MySQL port `3308` |
| `apps/api/tests/member-auth.test.ts` | Daftar akun member, login, logout, sama cek sesi | Integration | Ya, MySQL port `3308` |
| `apps/api/tests/admin-auth.test.ts` | Login admin, logout, `/me`, dan proteksi cookie | Integration | Ya, MySQL port `3308` |
| `apps/api/tests/admin-orders.test.ts` | Lihat daftar order di sisi admin, approve, dan cancel | Integration | Ya, MySQL port `3308` |
| `apps/api/tests/admin-products.test.ts` | Tambah, ubah, arsip produk oleh admin, plus presigned upload | Integration | Ya, MySQL port `3308` |
| `apps/web/e2e/*.spec.ts` | Tes klik-klik di browser (halaman produk, keranjang, checkout, approve admin, login member) | E2E (Playwright) | Web `:5173` + API `:8787` + MySQL |
| `scripts/smoke.sh` | Smoke test pakai `curl` dari bikin order sampai statusnya jadi `paid` | E2E (Smoke) | Web + API + MySQL + `python3` |

## Cara Jalanin Test

Khusus test API yang nyentuh database (integration test), harus pakai MySQL test di port **`3308`** supaya tidak ganggu database dev di port `3306`. Setting-nya ada di `.env`:
- `DATABASE_URL_TEST=mysql://root:root@localhost:3308/maranatha_test`
- File `apps/api/tests/setup.ts` juga langsung pakai `localhost:3308`.

Nyalakan dulu container MySQL test dari folder root:

```bash
docker compose up -d mysql-test
```

Setelah database siap, tinggal jalankan sesuai kebutuhan:

```bash
# Jalankan unit test saja 
cd apps/api && bun test tests/unit

# Jalankan semua test API sekaligus
cd apps/api && bun test

# Jalankan satu file tertentu saja
cd apps/api && bun test tests/admin-auth.test.ts

# Jalankan test E2E Playwright
cd apps/web && bunx playwright test
```

# Cara Bikin Test Baru

## Buat test API 

```ts
import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { setupTestDb, getTestPool, teardownTestDb, resetToSeed } from "./setup";
import { buildApp } from "../src/app";
import { adminToken, ADMIN_COOKIE } from "../src/lib/auth";
import type { Env } from "../src/env";

let pool: ReturnType<typeof getTestPool>;

beforeAll(async () => {
  await setupTestDb();
  pool = getTestPool();
});

afterAll(async () => {
  await teardownTestDb();
});

const env: Env = {
  adminPassword: "secret-admin",
  adminSessionSecret: "test-secret",
  shippingFlatFee: 15000,
  bankName: "BCA",
  bankAccountNumber: "1234567890",
  bankAccountHolder: "PT Test",
  s3Bucket: "maranatha",
  s3Region: "us-east-1",
  s3PublicBaseUrl: "http://localhost:9000/maranatha",
  awsAccessKeyId: "test",
  awsSecretAccessKey: "test",
};

describe("contoh test baru", () => {
  test("akses route admin pakai cookie hasil adminToken", async () => {
    await resetToSeed();
    const app = buildApp({ pool, env });

    const res = await app.request("/api/admin/me", {
      headers: {
        Cookie: `${ADMIN_COOKIE}=${adminToken(env.adminSessionSecret)}`,
      },
    });

    expect(res.status).toBe(200);
  });
});
```

## Buat test E2E di web

```ts
import { test, expect } from "@playwright/test";

test("halaman utama nampilin daftar produk", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Kaos Katun Maranatha")).toBeVisible();
});
```

## Aturan Folder & Nama File

- `apps/api/tests/unit/*.test.ts` -> Khusus unit test. Jangan konek ke DB atau jaringan, dan jangan import `src/index.ts`.
- `apps/api/tests/*.test.ts` -> Integration test API yang memang butuh MySQL `:3308` lewat `tests/setup.ts`.
- `apps/web/e2e/*.spec.ts` -> Test E2E Playwright (pakai akhiran `.spec.ts`).

## Format Respon Error API

- `400` `VALIDATION` -> data yang dikirim tidak lolos validasi Zod
- `400` `PRODUCT_UNAVAILABLE` -> produk tidak ketemu atau lagi nonaktif
- `400` `INVALID_CONTENT_TYPE` -> file yang di-upload bukan gambar (`jpeg` / `png` / `webp`)
- `401` `UNAUTHORIZED` -> belum login atau cookie sesinya tidak valid
- `401` `WRONG_PASSWORD` -> password admin salah
- `401` `WRONG_CREDENTIALS` -> email atau password member salah
- `404` `NOT_FOUND` -> produk atau order tidak ditemukan
- `409` `EMAIL_TAKEN` -> email sudah dipakai waktu daftar member
- `409` `INVALID_STATE` -> status order tidak bisa diubah lagi (misal sudah bukan `pending`)
- `409` `OUT_OF_STOCK` -> stok kurang (khusus pas checkout ada tambahan field `items`)
- `500` `INTERNAL` -> error internal di server

## Kalau Ketemu Error Ini...

- **`ER_ACCESS_DENIED`**
  Biasanya salah user/password atau malah nyambung ke MySQL bawaan laptop. Pastikan targetnya container `mysql-test` di port `3308` pakai user `root` dan password `root`.
- **Folder migrasi `./drizzle` tidak ketemu**
  Di `apps/api/src/db/migrate.ts`, path migrasinya pakai `./drizzle`. Jadi `bun test` harus dijalankan dari dalam folder `apps/api` (`cd apps/api && bun test`), jangan dari root.
- **Port `3308` bentrok**
  Cek dulu pakai `docker ps` apakah ada container lain yang sudah memakai port `3308`. Matikan yang bentrok itu sebelum menyalakan `mysql-test`.
- **Test kadang lolos kadang gagal (flaky)**
  - Kalau error-nya `PROTOCOL_CONNECTION_LOST`, artinya container `mysql-test` baru nyala dan belum siap menerima koneksi. Tunggu sebentar lalu jalankan ulang, atau pakai `docker compose up -d --wait mysql-test`.
  - Kalau `db.test.ts` gagal karena jumlah produk bukan 8, kemungkinan ada test lain yang jalan sebelumnya dan belum mereset tabel `products`. Tambahkan `await resetToSeed()` sebelum nge-assert isi tabel.
