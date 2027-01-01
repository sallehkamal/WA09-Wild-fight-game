import { expect, it } from "vitest";
import {
  animals,
  stages,
  animalSchema,
  stageSchema,
  type Id,
} from "@/features/game/catalog";
import {
  initial,
  start,
  purchase,
  deploy,
  capacity,
  settle,
  saveSchema,
} from "@/features/game/progress";
import { battle, act, decide, damage } from "@/features/game/combat";

const player = start(initial, "hyena");
it("validates unique species and known opponents", () => {
  expect(animals).toHaveLength(19);
  expect(stages).toHaveLength(18);
  expect(animalSchema.safeParse(animals.map(() => animals[0])).success).toBe(
    false,
  );
  expect(
    stageSchema.safeParse({ ...stages[0], enemies: ["owl"] }).success,
  ).toBe(false);
});
it("grants one free starter and enforces deployment and prices", () => {
  expect(player.squad).toEqual(["hyena"]);
  expect(start(player, "boar")).toEqual(player);
  expect(start(initial, "lion")).toEqual(initial);
  expect(purchase(player, "boar")).toEqual(player);
  const rich = { ...player, tokens: 5000 };
  const bought = purchase(rich, "boar");
  expect(bought.tokens).toBe(4960);
  expect(purchase(bought, "boar")).toEqual(bought);
  const pair = deploy(bought, ["hyena", "boar"]);
  expect(pair.squad).toHaveLength(2);
  expect(deploy(pair, ["lion"])).toEqual(pair);
  expect(deploy(pair, ["boar", "boar"])).toEqual(pair);
  expect(deploy(purchase(pair, "hog"), [...pair.squad, "hog"]).squad).toEqual(
    pair.squad,
  );
  expect(
    saveSchema.safeParse({ ...pair, squad: ["lion", "boar"] }).success,
  ).toBe(false);
  expect(purchase(rich, "salty")).toEqual(rich);
  expect(purchase({ ...rich, cleared: 14 }, "salty").owned).toContain("salty");
});
it("pays scaled rewards, caps milestones and preserves clears on replays", () => {
  expect([0, 3, 8, 13, 18].map(capacity)).toEqual([4, 6, 9, 11, 12]);
  let save = {
    ...player,
    owned: ["hyena", "komodo"] as Id[],
    squad: ["komodo"] as Id[],
    cleared: 9,
  };
  expect(settle(save, 3, false, false, 0).tokens).toBe(8);
  expect(settle(save, 3, true, false, 0).tokens).toBe(80);
  for (let i = 0; i < 3; i++) save = settle(save, 9, true, true, 4);
  expect(save.missions).toEqual([3, 1, 10]);
  expect(settle(save, 9, true, true, 4)).toEqual({
    ...save,
    tokens: save.tokens + 120,
  });
  expect(settle(save, 0, true, true, 0).cleared).toBe(10);
  expect(settle(save, 15, true, true, 0)).toEqual(save);
});
function _duel(id: Id) {
  const b = battle([id], 1);
  b.turn = 0;
  b.units[0].energy = 1;
  b.units[1].hp = b.units[1].max = 1000;
  return b;
}
it("orders by speed, keeps duplicate units separate and skips defeated targets", () => {
  const b = battle(["hog", "elephant"], 0);
  expect(b.units[b.turn].id).toBe("hog");
  b.units[2].hp = 1;
  const next = act(b, "basic", 2, 0.8);
  expect(next.units[2].hp).toBe(0);
  expect(next.units[3].hp).toBeGreaterThan(1);
  expect(next.turn).not.toBe(2);
  expect(b.units[2].hp).toBe(1);
});
it("builds energy, spends it and guards until the next turn", () => {
  const b = _duel("hog");
  b.units[0].energy = 0;
  expect(act(b, "skill", 1, 0.5)).toEqual(b);
  const basic = act(b, "basic", 1, 0.5);
  expect(basic.units[0].energy).toBe(1);
  expect(act(_duel("hog"), "skill", 1, 0.5).units[0].energy).toBe(0);
  const guard = act(b, "defend", 1, 0.5);
  expect(guard.units[0].effects.Guard).toBe(1);
  expect(act(guard, "basic", 0, 0.5).units[0].effects.Guard).toBeFalsy();
});
it("applies armor, armor break, venom and guard to physical damage", () => {
  const [a, d] = _duel("hog").units;
  a.attack = 120;
  d.defense = 50;
  expect(damage(a, d)).toBe(80);
  d.effects.Guard = 1;
  expect(damage(a, d)).toBe(48);
  d.effects = { Break: 2 };
  expect(damage(a, d)).toBe(96);
  d.effects = { Venom: 1 };
  expect(damage(a, d)).toBeGreaterThan(80);
});
it.each(animals)("resolves $skill without mutating input", ({ id }) => {
  const b = _duel(id);
  const n = act(b, "skill", 1, 0.05);
  expect(n.units[1].hp).toBeLessThan(1000);
  expect(b.units[1].hp).toBe(1000);
});
it("applies stacking damage, skips turns and expires control", () => {
  for (const id of ["komodo", "saber", "tiger", "hyena"] as const) {
    const b = _duel(id);
    const effect = (
      {
        komodo: "Venom",
        saber: "Bleed",
        tiger: "Bleed",
        hyena: "Break",
      } as const
    )[id];
    const target = act(b, "skill", 1, 0.8).units[1];
    expect(target.effects[effect]).toBeGreaterThan(0);
  }
  for (const id of ["snake", "boar"] as const) {
    const n = act(_duel(id), "skill", 1, 0.1);
    expect(n.turn).toBe(0);
  }
});
it("focuses lowest HP and opens with specialist skills", () => {
  const b = battle(["boar", "hog"], 0);
  b.turn = 2;
  b.units[1].hp = 1;
  expect(decide(b).target).toBe(1);
  for (const stage of [3, 7, 9, 12]) {
    const n = battle(["boar"], stage);
    n.turn = n.units.length === 3 ? 2 : 1;
    expect(decide(n).action).toBe("skill");
  }
});
it("enrages only below 40 percent and sustains signature rotation", () => {
  const b = battle(["hog"], 13);
  b.turn = 0;
  const boss = b.units[1];
  boss.max = 1000;
  boss.hp = 400 + damage(b.units[0], boss);
  expect(act(b, "basic", 1, 0.9).units[1].effects.Enrage).toBeFalsy();
  boss.hp--;
  const n = act(b, "basic", 1, 0.9);
  expect(n.units[1].effects.Enrage).toBeTruthy();
  expect(decide(n).action).toBe("skill");
});
it("guarantees a critical pounce against bleeding foes", () => {
  const b = _duel("ngandong");
  const normal = act(b, "skill", 1, 0.99);
  b.units[1].effects.Bleed = 1;
  expect(act(b, "skill", 1, 0.99).units[1].hp).toBeLessThan(
    normal.units[1].hp - 30,
  );
});
