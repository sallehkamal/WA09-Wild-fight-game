import { expect, it } from "vitest";
import { act, battle, decide } from "@/features/game/combat";
import { stages, type Id } from "@/features/game/catalog";
import { capacity, weight } from "@/features/game/progress";

function _simulate(squad: Id[], stage: number, roll: number) {
  expect(weight(squad)).toBeLessThanOrEqual(capacity(stage));
  let b = battle(squad, stage);
  for (let i = 0; i < 180 && !b.outcome; i++) {
    const { action, target } = decide(b);
    b = act(b, action, target, roll);
  }
  expect(b.outcome).toBeDefined();
  return b.outcome;
}
it.each(["boar", "hog", "hyena"] as const)(
  "can clear the opening fight with %s",
  (id) => {
    expect(_simulate([id], 0, 0.7)).toBe("Victory");
  },
);
it.each(stages.map((s, index) => ({ ...s, index })))(
  "can win $name within the available capacity",
  ({ index }) => {
    const squads: Id[][] =
      index < 3
        ? [
            ["boar", "hog"],
            ["hyena", "hog"],
          ]
        : index < 8
          ? [
              ["tiger", "grizzly"],
              ["lion", "seal"],
              ["komodo", "tiger"],
            ]
          : index < 13
            ? [
                ["hippo", "snake"],
                ["lion", "seal", "komodo"],
                ["nile", "snake"],
              ]
            : [
                ["hippo", "snake", "seal"],
                ["nile", "hippo", "tiger"],
                ["snake", "nile", "komodo"],
              ];
    expect(
      squads.some((team) =>
        [0.05, 0.45, 0.9].some(
          (roll) => _simulate(team, index, roll) === "Victory",
        ),
      ),
    ).toBe(true);
  },
);
