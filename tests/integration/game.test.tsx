// @vitest-environment jsdom
import { expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Game } from "@/features/game";
it("selects a starter and enters combat", async () => {
  render(<Game />);
  fireEvent.click(await screen.findByRole("button", { name: /Warthog/i }));
  fireEvent.click(screen.getByRole("button", { name: /Confirm starter/i }));
  fireEvent.click(await screen.findByRole("button", { name: /Start battle/i }));
  expect(
    await screen.findByRole("button", { name: /Basic attack/i }),
  ).toBeTruthy();
  expect(screen.getByRole("switch", { name: /Auto/i })).toBeTruthy();
});
