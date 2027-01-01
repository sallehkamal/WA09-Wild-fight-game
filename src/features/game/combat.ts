import { animal, stages, type Id } from "./catalog";

type Effect =
  | "Bleed"
  | "Venom"
  | "Break"
  | "Stun"
  | "Bind"
  | "Power"
  | "Fortify"
  | "Weaken"
  | "Guard"
  | "Enrage";
export type Action = "basic" | "skill" | "defend";
export interface Unit {
  id: Id;
  slot: number;
  isEnemy: boolean;
  hp: number;
  max: number;
  attack: number;
  defense: number;
  energy: number;
  effects: Partial<Record<Effect, number>>;
  shield: number;
  bleedTurns: number;
  venomTurns: number;
}
export interface Battle {
  stage: number;
  units: Unit[];
  order: number[];
  turn: number;
  round: number;
  stacks: number;
  log: string[];
  outcome?: "Victory" | "Defeat";
}
export function battle(squad: Id[], stage: number): Battle {
  const { enemies, scale, tier } = stages[stage];
  const units: Unit[] = [...squad, ...enemies].map((id, slot) => {
    const isEnemy = slot >= squad.length;
    const a = animal(id);
    const hp = Math.round(a.hp * (isEnemy ? scale : 1));
    const opensReady = tier >= 3 || ["lion", "komodo"].includes(id);
    return {
      id,
      slot,
      isEnemy,
      hp,
      max: hp,
      defense: a.defense,
      attack: Math.round(a.attack * (isEnemy ? Math.min(scale, 1.28) : 1)),
      energy: Number(isEnemy && opensReady),
      effects: {},
      shield: 0,
      bleedTurns: 0,
      venomTurns: 0,
    };
  });
  const order = units
    .map((u) => u.slot)
    .sort((a, b) => animal(units[b].id).speed - animal(units[a].id).speed);
  return { stage, units, order, turn: order[0], round: 1, stacks: 0, log: [] };
}

export function decide(b: Battle): { action: Action; target: number } {
  const u = b.units[b.turn];
  const foes = b.units.filter((v) => v.isEnemy !== u.isEnemy && v.hp > 0);
  const isControl = u.isEnemy && stages[b.stage].tier === 3 && u.id === "snake";
  foes.sort((a, c) => (isControl ? c.attack - a.attack : a.hp - c.hp));
  return { action: u.energy ? "skill" : "basic", target: foes[0].slot };
}

export function damage(a: Unit, d: Unit, power = 1, pierce = 0) {
  const e = d.effects;
  const armor =
    d.defense *
    (1 - pierce) *
    (e.Break ? 0.5 : 1) *
    (e.Venom ? 0.75 : 1) *
    (e.Fortify ? 1.6 : 1);
  const force =
    a.attack *
    power *
    (a.effects.Power ? 1.35 : 1) *
    (a.effects.Weaken ? 0.7 : 1) *
    (a.effects.Enrage ? 1.35 : 1);
  const passive = d.id === "nile" ? 0.8 : d.id === "hippo" ? 0.75 : 1;
  return Math.max(
    1,
    Math.round(((force * 100) / (100 + armor)) * passive * (e.Guard ? 0.6 : 1)),
  );
}
function _hurt(b: Battle, u: Unit, amount: number) {
  u.hp = Math.max(0, u.hp - amount);
  if (
    u.hp &&
    u.isEnemy &&
    stages[b.stage].tier === 4 &&
    u.hp < u.max * 0.4 &&
    !u.effects.Enrage
  ) {
    u.effects.Enrage = 1;
    u.energy = 1;
    b.log.unshift(animal(u.id).name + " enraged!");
  }
}
function _strike(b: Battle, a: Unit, d: Unit, skill: boolean, roll: number) {
  let power = 1,
    pierce = 0,
    hits = 1;
  let isCrit = false;
  if (skill) {
    power = 1.55;
    switch (a.id) {
      case "boar":
        if (roll < 0.4) d.effects.Stun = 1;
        break;
      case "hog":
        pierce = 0.7;
        break;
      case "hyena":
        d.effects.Break = 2;
        break;
      case "lion":
      case "atlas":
        for (const ally of b.units.filter((v) => v.isEnemy === a.isEnemy)) {
          ally.effects.Power = 3;
          if (a.id === "atlas") ally.effects.Fortify = 3;
        }
        power = a.id === "atlas" ? 1.1 : 1;
        break;
      case "tiger":
      case "saber": {
        const stacks = a.id === "saber" ? 2 : 1;
        d.effects.Bleed = (d.effects.Bleed ?? 0) + stacks;
        d.bleedTurns = 3;
        if (!a.isEnemy) b.stacks += stacks;
        isCrit = roll < (a.id === "saber" ? 0.35 : 0.6);
        power = 1.2;
        break;
      }
      case "grizzly":
        a.effects.Fortify = 3;
        power = 1.8;
        break;
      case "seal":
        a.shield = Math.round(a.max * 0.18);
        d.effects.Stun = 1;
        break;
      case "komodo":
        d.effects.Venom = (d.effects.Venom ?? 0) + 1;
        d.venomTurns = 3;
        if (!a.isEnemy) b.stacks++;
        break;
      case "snake":
        d.effects.Bind = roll < 0.3 ? 2 : 1;
        power = 1;
        break;
      case "nile":
        power = 2;
        break;
      case "polar":
        power = d.effects.Stun || d.effects.Bind ? 2.7 : 1.8;
        break;
      case "hippo":
        power = 2.15;
        break;
      case "rhino":
        power = 1.2;
        if (roll < 0.3) d.effects.Stun = 1;
        break;
      case "elephant":
        power = 1.2;
        d.effects.Weaken = 2;
        break;
      case "salty":
        pierce = 1;
        if (d.hp < d.max / 2) power *= 2;
        break;
      case "ngandong":
        pierce = 0.6;
        isCrit = !!d.effects.Bleed || roll < 0.2;
        break;
      case "american":
        hits = 3;
        power = 0.53 + 0.35 * (1 - a.hp / a.max);
        break;
    }
  }
  if (isCrit) power *= a.id === "saber" ? 3 : 2;
  const total = damage(a, d, power, pierce) * hits;
  const absorbed = Math.min(total, d.shield);
  d.shield -= absorbed;
  _hurt(b, d, total - absorbed);
  b.log.unshift(
    animal(d.id).name +
      " −" +
      (total - absorbed) +
      (isCrit ? " CRIT" : "") +
      (hits > 1 ? " (3 hits)" : ""),
  );
}

function _expire(u: Unit, effects: Effect[]) {
  for (const key of effects) {
    const turns = u.effects[key];
    if (turns && turns > 1) u.effects[key] = turns - 1;
    else delete u.effects[key];
  }
}
function _finished(b: Battle) {
  if (!b.units.some((u) => u.isEnemy && u.hp)) b.outcome = "Victory";
  if (!b.units.some((u) => !u.isEnemy && u.hp)) b.outcome = "Defeat";
  return !!b.outcome;
}
// Resolve upkeep and forced skips before returning the next playable turn.
function _advance(b: Battle) {
  while (!_finished(b)) {
    const index = (b.order.indexOf(b.turn) + 1) % b.order.length;
    if (!index) b.round++;
    b.turn = b.order[index];
    const u = b.units[b.turn];
    if (!u.hp) continue;
    const e = u.effects;
    delete e.Guard;
    const loss = Math.ceil(
      u.max *
        ((e.Bleed ?? 0) * 0.04 + (e.Venom ?? 0) * 0.05 + (e.Bind ? 0.1 : 0)),
    );
    if (loss) {
      _hurt(b, u, loss);
      b.log.unshift(animal(u.id).name + " −" + loss + " over time");
    }
    if (e.Bleed && --u.bleedTurns <= 0) delete e.Bleed;
    if (e.Venom && --u.venomTurns <= 0) delete e.Venom;
    if (!u.hp) continue;
    if (!e.Stun && !e.Bind) return;
    b.log.unshift(animal(u.id).name + (e.Bind ? " bound" : " stunned"));
    _expire(u, ["Bind", "Stun", "Weaken", "Power", "Break", "Fortify"]);
  }
}
export function act(
  state: Battle,
  action: Action,
  target: number,
  roll: number,
): Battle {
  if (state.outcome) return state;
  const b = structuredClone(state);
  const a = b.units[b.turn],
    d = b.units[target];
  if (action === "skill" && !a.energy) return state;
  if (action !== "defend" && (!d?.hp || d.isEnemy === a.isEnemy)) return state;
  const isSkill = action === "skill";
  const info = animal(a.id);
  if (action === "defend") a.effects.Guard = 1;
  else {
    a.energy = isSkill ? Number(!!a.effects.Enrage) : 1;
    const isArea = isSkill && ["rhino", "elephant", "atlas"].includes(a.id);
    const targets = isArea
      ? b.units.filter((u) => u.isEnemy !== a.isEnemy && u.hp)
      : [d];
    targets.forEach((v) => _strike(b, a, v, isSkill, roll));
  }
  b.log.unshift(
    info.name +
      " · " +
      (isSkill ? info.skill : action === "basic" ? "Basic attack" : "Defend"),
  );
  _expire(a, ["Weaken", "Power", "Break", "Fortify"]);
  _advance(b);
  b.log = b.log.slice(0, 12);
  return b;
}
