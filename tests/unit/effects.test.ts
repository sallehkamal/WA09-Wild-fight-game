import { expect, it } from "vitest";
import { act, battle, decide, damage } from "@/features/game/combat";
import type { Id } from "@/features/game/catalog";

function _skill(id: Id, roll = 0.8) {
  const b = battle([id], 1);
  b.units[1].max = b.units[1].hp = 1000;
  b.units[0].energy = 1;
  b.turn = 0;
  return act(b, "skill", 1, roll);
}
it("stacks and expires poison and bleed after three upkeeps", () => {
  for (const id of ["komodo", "tiger"] as const) {
    const effect = id === "komodo" ? "Venom" : "Bleed";
    let b = _skill(id);
    b.units[0].hp = b.units[0].max = 1000;
    b.units[0].energy = 1;
    b = act(b, "defend", 0, 0.5);
    b = act(b, "skill", 1, 0.5);
    expect(b.units[1].effects[effect]).toBe(2);
    expect(b.stacks).toBe(2);
    const hp = b.units[1].hp;
    for (let i = 0; i < 4; i++) b = act(b, "defend", 0, 0.5);
    expect(b.units[1].hp).toBe(hp - (id === "komodo" ? 200 : 160));
    expect(b.units[1].effects[effect]).toBeUndefined();
  }
});
it("deals bind damage twice and suppresses two actions on a low roll", () => {
  const b = _skill("snake", 0.1);
  expect(b.units[1].hp).toBe(900 - damage(b.units[0], b.units[1]));
  const n = act(b, "defend", 1, 0.5);
  expect(n.turn).toBe(0);
  expect(n.units[1].hp).toBe(b.units[1].hp - 100);
  expect(n.units[1].effects.Bind).toBeUndefined();
});
it("reduces damage for passive tanks and buffs active tanks", () => {
  const b = _skill("grizzly");
  const [a, d] = b.units;
  expect(a.effects.Fortify).toBe(2);
  d.defense = 0;
  a.attack = 100;
  expect(damage(a, { ...d, id: "nile" })).toBe(80);
  expect(damage(a, { ...d, id: "hippo" })).toBe(75);
  expect(_skill("seal").units[0].shield).toBe(47);
});
it("buffs allies and weakens or stuns all opponents", () => {
  for (const id of ["lion", "atlas", "elephant", "rhino"] as const) {
    const b = battle([id, "boar"], 7);
    b.turn = 0;
    b.units[0].energy = 1;
    const n = act(b, "skill", 2, 0.1);
    if (id === "lion" || id === "atlas")
      expect(n.units[1].effects.Power).toBeTruthy();
    if (id === "atlas") expect(n.units[1].effects.Fortify).toBeTruthy();
    if (id !== "lion")
      expect(n.units.slice(2).every((u) => u.hp < u.max)).toBe(true);
    if (id === "elephant") expect(n.units[3].effects.Weaken).toBe(2);
    if (id === "rhino") expect(n.units[3].effects.Stun).toBe(1);
  }
});
it("executes below half, punishes control and scales fury at low HP", () => {
  for (const id of ["salty", "polar", "american"] as const) {
    const b = battle([id], 1);
    b.turn = 0;
    b.units[0].energy = 1;
    const d = b.units[1];
    d.max = 2000;
    d.hp = 1000;
    const normal = d.hp - act(b, "skill", 1, 0.8).units[1].hp;
    if (id === "salty") d.hp--;
    if (id === "polar") d.effects.Stun = 1;
    if (id === "american") b.units[0].hp = 1;
    expect(d.hp - act(b, "skill", 1, 0.8).units[1].hp).toBeGreaterThan(normal);
  }
});
it("prefers the most dangerous opponent for lockdown", () => {
  const b = battle(["boar", "tiger"], 12);
  b.turn = 3;
  expect(decide(b).target).toBe(1);
});
