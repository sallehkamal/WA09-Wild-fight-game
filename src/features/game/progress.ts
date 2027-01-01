import { z } from "zod";
import { animal, idSchema, missions, stages, type Id } from "./catalog";

export function capacity(cleared: number) {
  return cleared < 3
    ? 4
    : cleared < 8
      ? 6
      : cleared < 13
        ? 9
        : cleared < 18
          ? 11
          : 12;
}
export function weight(ids: Id[]) {
  return ids.reduce((sum, id) => sum + animal(id).tier + 1, 0);
}
export function price(id: Id) {
  return [0, 40, 120, 240, 400][animal(id).tier];
}
export function isLocked(id: Id, cleared: number) {
  return (
    animal(id).tier === 4 &&
    !stages.slice(0, cleared).some((s) => s.enemies.includes(id))
  );
}
const ids = z
  .array(idSchema)
  .refine((list) => new Set(list).size === list.length);
const count = z.number().int().nonnegative().safe();
export const saveSchema = z
  .object({
    owned: ids,
    squad: ids,
    tokens: count,
    cleared: count.max(stages.length),
    missions: z.array(count).length(3),
    sound: z.boolean(),
    motion: z.boolean(),
  })
  .strict()
  .refine(
    (s) =>
      s.squad.length <= 3 &&
      (s.squad.length > 0 || (!s.owned.length && !s.cleared && !s.tokens)) &&
      s.squad.every((id) => s.owned.includes(id)) &&
      weight(s.squad) <= capacity(s.cleared) &&
      s.owned.every((id) => !isLocked(id, s.cleared)) &&
      s.missions.every((v, i) => v <= missions[i].goal),
  );
export type Save = z.infer<typeof saveSchema>;
export const initial: Save = {
  owned: [],
  squad: [],
  tokens: 0,
  cleared: 0,
  missions: [0, 0, 0],
  sound: true,
  motion: true,
};
export function start(s: Save, id: Id): Save {
  return s.owned.length || animal(id).tier !== 1
    ? s
    : { ...s, owned: [id], squad: [id] };
}
export function purchase(s: Save, id: Id): Save {
  if (
    !s.owned.length ||
    s.owned.includes(id) ||
    isLocked(id, s.cleared) ||
    s.tokens < price(id)
  )
    return s;
  return { ...s, tokens: s.tokens - price(id), owned: [...s.owned, id] };
}
export function deploy(s: Save, squad: Id[]): Save {
  const result = saveSchema.safeParse({ ...s, squad });
  return result.success ? result.data : s;
}
export function settle(
  s: Save,
  index: number,
  win: boolean,
  flawless: boolean,
  stacks: number,
): Save {
  const stage = stages[index];
  if (!stage || index > s.cleared || !s.squad.length) return s;
  let tokens = s.tokens + (win ? stage.tier * 40 : 8);
  const gains = {
    reptile: Number(
      win &&
        s.squad.some((id) => ["komodo", "snake", "nile", "salty"].includes(id)),
    ),
    rhino: Number(win && flawless && stage.enemies.includes("rhino")),
    stacks,
  };
  const progress = missions.map(({ id, goal, reward }, i) => {
    const next = Math.min(goal, s.missions[i] + gains[id]);
    if (next === goal && s.missions[i] < goal) tokens += reward;
    return next;
  });
  return {
    ...s,
    tokens,
    missions: progress,
    cleared: win ? Math.max(s.cleared, index + 1) : s.cleared,
  };
}
