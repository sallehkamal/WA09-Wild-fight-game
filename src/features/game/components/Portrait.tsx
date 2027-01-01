import { animals, type Id } from "../catalog";
export function Portrait({ id }: { id: Id }) {
  const index = animals.findIndex((a) => a.id === id);
  const isStarter = index < 3;
  const tile = [0, 1, 2, 3, 10, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15][
    index - 3
  ];
  const position = isStarter
    ? index * 50 + "% 45%"
    : ((tile % 4) * 100) / 3 + "% " + (Math.floor(tile / 4) * 100) / 3 + "%";
  return (
    <span
      aria-hidden
      className={"portrait " + (isStarter ? "starter-art" : "")}
      style={{ backgroundPosition: position }}
    />
  );
}
