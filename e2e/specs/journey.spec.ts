import { expect, test } from "@playwright/test";
test("wins, recruits, deploys, reloads, exports and resets", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name: RegExp) => page.getByRole("button", { name });
  await button(/Warthog/i).click();
  await button(/Confirm starter/i).click();
  await button(/Start battle/i).click();
  await page.getByRole("switch", { name: "Auto" }).click();
  await expect(page.getByText(/Victory · \+40/i)).toBeVisible({
    timeout: 12000,
  });
  await button(/Campaign/i).click();
  await button(/Shop/i).click();
  await button(/Recruit · 40$/i)
    .first()
    .click();
  await button(/^Squad$/i).click();
  await button(/Deploy/i).click();
  await expect(page.getByText(/Squad · 2/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Squad · 2/)).toBeVisible();
  await button(/Settings/i).click();
  const download = page.waitForEvent("download");
  await button(/Export save/i).click();
  expect((await download).suggestedFilename()).toBe("wild-apex.json");
  await button(/Reset progress/i).click();
  await button(/Erase progress/i).click();
  await expect(button(/Confirm starter/i)).toBeVisible();
});
