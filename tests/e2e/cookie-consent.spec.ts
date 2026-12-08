import { expect, test } from "@playwright/test";

test("cookie choices persist and can be customized on desktop and mobile", async ({
  page,
}) => {
  await page.goto("/privacy");
  const banner = page.getByRole("complementary", { name: "Cookie consent" });
  await expect(
    banner.getByRole("button", { name: "Accept all", exact: true }),
  ).toBeVisible();
  await expect(
    banner.getByRole("button", { name: "Reject", exact: true }),
  ).toHaveCount(0);
  await banner.getByRole("button", { name: "Customize", exact: true }).click();
  await expect(
    banner.getByRole("checkbox", { name: /^Analytics/ }),
  ).not.toBeChecked();
  await banner.getByRole("checkbox", { name: /^Analytics/ }).check();
  await banner.getByRole("button", { name: "Save preferences" }).click();
  await expect(banner).toHaveCount(0);
  await page.reload();
  await expect(banner).toHaveCount(0);
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await expect(
    banner.getByRole("checkbox", { name: /^Analytics/ }),
  ).toBeChecked();
  await expect(
    banner.getByRole("checkbox", { name: /^Advertising/ }),
  ).toHaveCount(0);
  await expect(
    page.locator("#microsoft-clarity, #google-analytics, #google-ads"),
  ).toHaveCount(0);
  await page.screenshot({
    path: `test-results/cookie-preferences-${test.info().project.name}.png`,
  });
  await banner.getByRole("checkbox", { name: /^Analytics/ }).uncheck();
  await banner.getByRole("button", { name: "Save preferences" }).click();
  await expect(
    page.getByRole("button", { name: "Cookie settings" }),
  ).toBeVisible();
  await expect(banner).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("ae-cookie-consent-v2")!),
    ),
  ).toMatchObject({ analytics: false });
});
