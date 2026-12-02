import { test, expect, type Page } from "@playwright/test";

// Tunggu sampai Svelte selesai hydrate (menu Login/Logout di header baru muncul setelah client aktif)
async function tungguSiap(page: Page) {
  await expect(page.locator("header nav")).toContainText(/Login|Logout/);
}

test("home dan halaman produk menampilkan daftar produk", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Produk Terbaru")).toBeVisible();
  await expect(page.getByText("Kaos Katun Maranatha")).toBeVisible();

  await page.getByRole("link", { name: "Lihat Produk" }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByText("Kemeja Flanel")).toBeVisible();
  await expect(page.getByText("Tote Bag Kanvas")).toBeVisible();
});

test("tambah ke cart membuat badge bertambah dan tetap ada setelah reload", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: /Kaos Katun Maranatha/ }).click();
  await tungguSiap(page);

  await page.getByRole("button", { name: "Tambah ke Cart" }).click();
  const badge = page.getByTestId("cart-badge");
  await expect(badge).toHaveText("1");

  await page.reload();
  await expect(badge).toHaveText("1");
});

test("checkout order sampai di-approve admin menjadi paid", async ({ page }) => {
  // tambah produk ke cart dulu
  await page.goto("/products");
  await page.getByRole("link", { name: /Kaos Katun Maranatha/ }).click();
  await tungguSiap(page);
  await page.getByRole("button", { name: "Tambah ke Cart" }).click();
  await expect(page.getByTestId("cart-badge")).toHaveText("1");

  // lanjut ke checkout
  await page.goto("/checkout");
  await tungguSiap(page);
  await page.locator("#name").fill("Aurel Pembeli");
  await page.locator("#email").fill("aurel.pembeli@example.com");
  await page.locator("#phone").fill("08123456789");
  await page.locator("#address").fill("Jl. Surya Sumantri No. 65 Bandung");
  await page.getByRole("button", { name: "Buat Pesanan" }).click();

  await expect(page).toHaveURL(/\/order\/ORD-/);
  await expect(page.getByText("Menunggu Pembayaran")).toBeVisible();
  await expect(page.getByText("Instruksi Pembayaran")).toBeVisible();

  const orderUrl = page.url();
  const orderCode = orderUrl.split("/").pop()!;

  // login sebagai admin lalu approve order tadi
  await page.goto("/admin");
  await page.locator("#password").fill(process.env.ADMIN_PASSWORD ?? "admin123");
  await page.getByRole("button", { name: "Masuk" }).click();

  const orderRow = page.locator("div.p-4", { hasText: orderCode });
  await expect(orderRow).toBeVisible();
  await orderRow.getByRole("button", { name: "Approve" }).click();

  // cek halaman order berubah jadi sudah dibayar
  await page.goto(orderUrl);
  await expect(page.getByText("Sudah Dibayar")).toBeVisible();
  await expect(page.getByText(/Pembayaran diterima/)).toBeVisible();
});

test("register member lalu login dan logout", async ({ page }) => {
  const email = `member-${Date.now()}@example.com`;
  const password = "password123";

  await page.goto("/register");
  await tungguSiap(page);
  await page.locator("#name").fill("Aurel Member");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Daftar" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("Aurel Member")).toBeVisible();

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page.getByRole("link", { name: "Login" })).toBeVisible();

  await page.goto("/login");
  await tungguSiap(page);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("Aurel Member")).toBeVisible();

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page.getByRole("link", { name: "Login" })).toBeVisible();
});
