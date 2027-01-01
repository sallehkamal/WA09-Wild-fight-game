import { z } from "zod";
import roster from "./data/animals.json";
import campaign from "./data/villains.json";
import bounties from "./data/missions.json";

export const idSchema = z.enum([
  "boar",
  "hog",
  "hyena",
  "lion",
  "tiger",
  "grizzly",
  "seal",
  "komodo",
  "snake",
  "nile",
  "polar",
  "hippo",
  "rhino",
  "elephant",
  "salty",
  "saber",
  "ngandong",
  "atlas",
  "american",
]);
export type Id = z.infer<typeof idSchema>;
const stat = z.number().int().positive();
const tier = stat.max(4);
const label = z.string().min(1);
export const animalSchema = z
  .array(
    z.object({
      id: idSchema,
      name: label,
      tier,
      role: label,
      hp: stat,
      attack: stat,
      defense: stat,
      speed: stat,
      skill: label,
      description: label,
    }),
  )
  .length(19)
  .refine((rows) => new Set(rows.map((a) => a.id)).size === 19);
export const animals = animalSchema.parse(roster);
export type Animal = (typeof animals)[number];
export function animal(id: Id): Animal {
  const entry = animals.find((a) => a.id === id);
  if (!entry) throw new Error("Unknown animal");
  return entry;
}
export const stageSchema = z.object({
  name: label,
  tier,
  enemies: z.array(idSchema).min(1).max(3),
  scale: z.number().positive(),
});
export const stages = z
  .array(stageSchema)
  .length(18)
  .refine((rows) =>
    rows.every((s, i) => s.tier === (i < 3 ? 1 : i < 8 ? 2 : i < 13 ? 3 : 4)),
  )
  .parse(campaign);
export const missions = z
  .array(
    z.object({
      id: z.enum(["reptile", "rhino", "stacks"]),
      title: label,
      goal: stat,
      reward: stat,
    }),
  )
  .length(3)
  .refine((rows) => new Set(rows.map((m) => m.id)).size === 3)
  .parse(bounties);
export const BIOMES = [
  "Savanna Outskirts",
  "Swamp Ambush",
  "Titan Riverbank",
  "Prehistoric Wilds",
];
