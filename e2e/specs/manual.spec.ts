import { expect, test } from "@playwright/test";

test("returns control to the player when auto is turned off", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name: RegExp) => page.getByRole("button", { name });
  await button(/Warthog/i).click();
  await button(/Confirm starter/i).click();
  await button(/Start battle/i).click();
  await page.getByRole("button").filter({hasText: "Hyena"})
    .last()
    .click();
  await button(/Basic attack/i).click();
  const auto = page.getByRole("switch", { name: "Auto" });
  await auto.click();
  await auto.click();
  await expect(auto).not.toBeChecked();
  await expect(button(/Reckless Rush/i)).toBeEnabled();
  await button(/Reckless Rush/i).click();
  await expect(page.getByText("KO")).toBeVisible();
  await button(/Leave battle/i).click();
  await expect(page.getByText(/0 of 18 cleared/)).toBeVisible();
});
