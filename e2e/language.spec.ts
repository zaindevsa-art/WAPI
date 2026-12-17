import { expect, test } from "@playwright/test";
import { APP_URL, E2E } from "./support/env";

test("change interface language, persist, navigate, and return to English", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByText("Welcome back", { exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Interface language" }).selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("أهلًا بعودتك", { exact: true })).toBeVisible();

  const response = await page.request.post("/api/auth/login", {
    data: { email: E2E.admin.email, password: E2E.admin.password },
    headers: { origin: APP_URL },
  });
  expect(response.ok()).toBe(true);
  await page.goto("/app");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("navigation").getByRole("link", { name: "لوحة التحكم" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("combobox", { name: "لغة الواجهة" })).toHaveValue("ar");

  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "فتح القائمة" }).click();
  await expect(page.locator('[data-slot="sheet-content"]')).toHaveAttribute("data-side", "right");
  await page.keyboard.press("Escape");

  await page.goto("/admin");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.getByRole("combobox", { name: "لغة الواجهة" }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("combobox", { name: "Interface language" })).toHaveValue("en");
});
