import type { CSSProperties } from "react";
import { ChevronDown, Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { animal, type Id } from "../catalog";
import type { Battle, Unit } from "../combat";
import type { Sequence } from "../useTurn";
import { Portrait } from "./Portrait";

const SHEETS: Record<Id, [number, number]> = {
  boar: [0, 0],
  hog: [0, 1],
  hyena: [0, 2],
  lion: [0, 3],
  tiger: [1, 0],
  grizzly: [1, 1],
  polar: [1, 2],
  saber: [1, 3],
  rhino: [2, 0],
  hippo: [2, 1],
  elephant: [2, 2],
  seal: [2, 3],
  nile: [3, 0],
  salty: [3, 1],
  komodo: [3, 2],
  snake: [3, 3],
  ngandong: [4, 0],
  atlas: [4, 1],
  american: [4, 2],
};
const MOVES: Record<Id, string> = {
  boar: "charge",
  hog: "charge",
  hyena: "bite",
  lion: "roar",
  tiger: "claw",
  grizzly: "claw",
  polar: "claw",
  seal: "slam",
  komodo: "venom",
  snake: "bind",
  nile: "bite",
  hippo: "bite",
  rhino: "charge",
  elephant: "slam",
  salty: "bite",
  saber: "claw",
  ngandong: "claw",
  atlas: "roar",
  american: "fury",
};
interface BattlefieldProps {
  battle: Battle;
  sequence?: Sequence;
  target: number;
  select: (slot: number) => void;
}
// Positions describe the feet, so differently sized species share the same ground.
function _place(team: Unit[], unit: Unit) {
  const i = team.indexOf(unit);
  const [x, y, width] =
    team.length === 1
      ? [25, 79, 31]
      : team.length === 2
        ? [
            [16, 68, 23],
            [30, 85, 26],
          ][i]
        : [
            [14, 65, 19],
            [34, 76, 20],
            [16, 91, 22],
          ][i];
  return {
    x: unit.isEnemy ? 100 - x : x,
    y,
    width: "min(" + width + "cqw, " + width * 2 + "cqh)",
  };
}

export function Battlefield({
  battle: b,
  sequence,
  target,
  select,
}: BattlefieldProps) {
  const before = sequence?.before ?? b;
  const actor = before.units[before.turn];
  const teams = [
    b.units.filter((u) => !u.isEnemy),
    b.units.filter((u) => u.isEnemy),
  ];
  const positions = teams.flatMap((team) => team.map((u) => _place(team, u)));
  const hasLanded = !!sequence && before !== b;
  const action = sequence?.action;
  const move =
    action === "defend"
      ? "guard"
      : action === "skill"
        ? MOVES[actor.id]
        : "strike";
  const aim = sequence?.target ?? target;
  const focus = positions[aim];
  return (
    <section
      aria-label="Battlefield"
      className="field"
      data-move={sequence ? move : "idle"}
      data-phase={!sequence ? "ready" : hasLanded ? "impact" : "windup"}
      style={
        { "--duration": (sequence?.duration ?? 0) + "ms" } as CSSProperties
      }
    >
      <div className="landscape" />
      <div className="meters">
        {teams.map((team, i) => (
          <div key={i} className={i ? "side rivals" : "side"}>
            {team.map((u) => {
              const a = animal(u.id);
              const isSelected = u.isEnemy && u.slot === target && !b.outcome;
              return (
                <Button
                  key={u.slot}
                  variant="plain"
                  className="meter"
                  disabled={!u.isEnemy || !u.hp || !!sequence || !!b.outcome}
                  aria-pressed={isSelected}
                  onClick={() => select(u.slot)}
                >
                  <Portrait id={u.id} />
                  <span className="meter-content">
                    <span className="label-line">
                      <strong>{a.name}</strong>
                      <span>{u.hp ? u.hp + " / " + u.max : "KO"}</span>
                    </span>
                    <Progress
                      label={a.name + " HP"}
                      value={(u.hp / u.max) * 100}
                    />
                  </span>
                  <Zap
                    aria-label={u.energy ? "Charged" : "Empty"}
                    size={17}
                    fill={u.energy ? "currentColor" : "none"}
                    className={u.energy ? "charged" : ""}
                  />
                </Button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="stage">
        {b.units.map((u) => {
          const pos = positions[u.slot],
            old = before.units[u.slot],
            dir = u.isEnemy ? -1 : 1;
          const [atlas, row] = SHEETS[u.id];
          const isActor = u.slot === actor.slot && !before.outcome;
          const isMoving = !!sequence && isActor;
          const isTarget = u.slot === target && u.isEnemy && !b.outcome;
          const loss = old.hp - u.hp;
          const blocked = old.shield > u.shield;
          const isHit = loss > 0 || blocked;
          const style = {
            "--x": pos.x + "cqw",
            "--y": pos.y + "cqh",
            "--w": pos.width,
            "--dir": dir,
            "--depth": isMoving ? 110 : pos.y,
            "--dx": focus
              ? "calc(" +
                (focus.x - pos.x) +
                "cqw - " +
                dir +
                " * (var(--w) + " +
                focus.width +
                ") * .34)"
              : "0px",
            "--dy": focus ? focus.y - pos.y + "cqh" : "0px",
            "--sheet": "url(/fight/" + atlas + ".webp)",
            "--row": (row * 100) / (atlas === 4 ? 2 : 3) + "%",
            "--rows": atlas === 4 ? "300%" : "400%",
            "--delay": -u.slot * 0.45 + "s",
          } as CSSProperties;
          const state = isMoving
            ? move === "guard"
              ? "bracing"
              : "attacking"
            : isHit
              ? "recoiling"
              : "idle";
          const effects = Object.entries(u.effects).map(
            ([name, num]) => name + (num > 1 ? " ×" + num : ""),
          );
          if (u.shield) effects.push("Shield " + u.shield);
          return (
            <div
              className={
                "beast " +
                state +
                (u.isEnemy ? " opponent" : "") +
                (!u.hp ? " fallen" : "")
              }
              key={u.slot}
              style={style}
              data-unit={u.slot}
            >
              <span className="shadow-ground" />
              <Button
                variant="plain"
                className="body-sprite"
                aria-label={
                  (u.isEnemy ? "Target " : "Ally ") +
                  animal(u.id).name +
                  " " +
                  (u.slot + 1)
                }
                onClick={() => select(u.slot)}
                disabled={!u.isEnemy || !u.hp || !!sequence || !!b.outcome}
              >
                <span className="sprite-frame" />
              </Button>
              {!!u.hp && (u.effects.Guard || u.shield > 0) && (
                <Shield className="guard-icon" />
              )}
              {!sequence && !!u.hp && (isActor || isTarget) && (
                <ChevronDown aria-hidden className="pointer" strokeWidth={4} />
              )}
              {!!u.hp && effects.length > 0 && (
                <span className="conditions">{effects.join(" · ")}</span>
              )}
              {isMoving && move !== "guard" && <span className="dust" />}
              {isHit && (
                <>
                  <span className="burst" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="damage display">
                    {loss ? "−" + loss : "Block"}
                  </span>
                </>
              )}
            </div>
          );
        })}
        {sequence && action !== "basic" && (
          <span className="skill-title display" key={actor.slot}>
            {action === "defend" ? "Defend" : animal(actor.id).skill}
          </span>
        )}
      </div>
    </section>
  );
}
