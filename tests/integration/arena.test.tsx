// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useGame } from "@/features/game/useGame";
import { initial, start } from "@/features/game/progress";
import { Arena } from "@/features/game/components/Arena";

function Scene() {
  const fight = useGame((s) => s.fight);
  return fight ? <Arena fight={fight} /> : null;
}
function _setup(motion = true) {
  vi.useFakeTimers();
  const s = useGame.getState();
  s.update({ ...start(initial, "hog"), motion, sound: false });
  s.enter(0);
  render(<Scene />);
}
afterEach(() => {
  cleanup();
  useGame.getState().leave();
  vi.useRealTimers();
});
const _hp = () => useGame.getState().fight?.units[1].hp;
const _advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
it("winds up then resolves a strike exactly once before the rival can move", () => {
  _setup();
  const hit = screen.getByRole("button", { name: /basic attack/i });
  fireEvent.click(hit);
  fireEvent.click(hit);
  expect(_hp()).toBe(55);
  expect(hit.hasAttribute("disabled")).toBe(true);
  _advance(650);
  expect(_hp()).toBe(25);
  expect(screen.getByText("−30")).toBeTruthy();
  expect(useGame.getState().fight?.units[0].hp).toBe(125);
});
it("does not let an abandoned attack land in the next encounter", () => {
  _setup();
  fireEvent.click(screen.getByRole("button", { name: /basic attack/i }));
  fireEvent.click(screen.getByRole("button", { name: /leave battle/i }));
  act(() => useGame.getState().enter(0));
  _advance(2000);
  expect(_hp()).toBe(55);
});
it("commits immediately when motion is off", () => {
  _setup(false);
  fireEvent.click(screen.getByRole("button", { name: /basic attack/i }));
  expect(_hp()).toBe(25);
});
it("braces in place when defending", () => {
  _setup();
  fireEvent.click(screen.getByRole("button", { name: /defend/i }));
  expect(document.querySelector('[data-move="guard"]')).toBeTruthy();
  _advance(450);
  expect(useGame.getState().fight?.units[0].effects.Guard).toBe(1);
  expect(_hp()).toBe(55);
});
