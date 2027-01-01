import { Flag, Shield, Swords, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Switch } from "@/components/ui/Switch";
import { animal, stages } from "../catalog";
import type { Battle } from "../combat";
import { useGame } from "../useGame";
import { useTurn } from "../useTurn";
import { Battlefield } from "./Battlefield";
import "./arena.css";

export function Arena({ fight: b }: { fight: Battle }) {
  const { reward, leave, enter } = useGame();
  const {
    isAuto,
    setAuto,
    hasMotion,
    sequence,
    actor,
    target,
    isWaiting,
    begin,
    setSelection,
  } = useTurn(b);
  const info = animal(actor.id);
  const isWin = b.outcome === "Victory";
  const isOver = b.outcome && !sequence;
  const action = sequence?.action;
  const move =
    action === "skill"
      ? info.skill
      : action === "defend"
        ? "Defend"
        : "Basic attack";
  const stage = stages[b.stage];
  const hasNext = isWin && b.stage < stages.length - 1;
  return (
    <main
      className={"arena biome" + stage.tier + (hasMotion ? "" : " reduced")}
    >
      <div className="match">
        <div className="match-title">
          <Button variant="icon" aria-label="Leave battle" onClick={leave}>
            <Flag />
          </Button>
          <h2>{stage.name}</h2>
          <label>
            Auto
            <Switch
              checked={isAuto}
              onCheckedChange={setAuto}
              disabled={!!isOver}
            />
          </label>
        </div>
        <Battlefield
          battle={b}
          sequence={sequence}
          target={target}
          select={setSelection}
        />
        <Card className="controls">
          {isOver ? (
            <div className="result">
              <h2>
                {b.outcome} · +{reward} tokens
              </h2>
              <Button variant="outline" onClick={leave}>
                Campaign
              </Button>
              <Button
                onClick={() => {
                  setSelection(-1);
                  enter(hasNext ? b.stage + 1 : b.stage);
                }}
              >
                {hasNext ? "Next battle" : "Fight again"}
              </Button>
            </div>
          ) : (
            <>
              <div className="turn" aria-live="polite">
                <span className="round">
                  Round {sequence?.before.round ?? b.round}
                </span>
                <strong>
                  {actor.isEnemy
                    ? "Rival turn"
                    : isAuto
                      ? "Auto battle"
                      : "Your turn"}{" "}
                  · <b>{info.name}</b>
                </strong>
                {b.units.some((u) => u.hp && u.effects.Enrage) && (
                  <strong className="text-red-400">Enraged!</strong>
                )}
              </div>
              <div className="actions">
                <Button
                  disabled={isWaiting}
                  onClick={() => begin("basic", target)}
                >
                  <Swords /> Basic attack
                </Button>
                <Button
                  variant="outline"
                  className="ability"
                  disabled={isWaiting || !actor.energy}
                  onClick={() => begin("skill", target)}
                >
                  <Zap />
                  {info.skill}
                </Button>
                <Button
                  variant="outline"
                  disabled={isWaiting}
                  onClick={() => begin("defend", target)}
                >
                  <Shield />
                  Defend
                </Button>
              </div>
              <p>
                {sequence
                  ? info.name + " · " + move
                  : actor.energy
                    ? info.description
                    : "Basic attacks charge your signature. Defend blocks 40% damage."}
              </p>
            </>
          )}
        </Card>
      </div>
      <div className="log" role="log">
        {b.log.slice(0, 4).join("  /  ") ||
          (b.units.filter((u) => u.isEnemy).length > 1
            ? "Select a rival on the field or in the health bars."
            : "")}
      </div>
    </main>
  );
}
