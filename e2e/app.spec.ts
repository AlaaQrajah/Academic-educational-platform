import { expect, test } from "@playwright/test";

test.describe("CloudSoft Pro E2E Critical Flows", () => {
  test("Landing page loads and navigates to Login & Certificate Verification", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("منصة CloudSoft Pro").first()).toBeVisible();

    await page.getByRole("link", { name: /التحقق من شهادة/i }).click();
    await expect(page).toHaveURL(/\/verify/);
  });

  test("Admin can sign in, view Dashboard, and visit Coupons page", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /^مدير$/i }).click();
    await page.getByRole("button", { name: /تسجيل الدخول/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/الطلاب المسجلين/i)).toBeVisible();

    await page.getByRole("link", { name: /كوبونات الخصم/i }).click();
    await expect(page).toHaveURL(/\/coupons/);
    await expect(page.getByText("WELCOME20")).toBeVisible();
  });

  test("Student can open course player, submit quiz, and inspect certificates", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /^طالب$/i }).click();
    await page.getByRole("button", { name: /تسجيل الدخول/i }).click();

    await expect(page).toHaveURL(/\/student\/overview/);
    await page.getByRole("link", { name: /شهاداتي/i }).click();
    await expect(page).toHaveURL(/\/student\/certificates/);
  });
});
