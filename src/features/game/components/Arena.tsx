import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Flag, Shield, Swords, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Switch } from "@/components/ui/Switch";
import { animal, stages } from "../catalog";
import { decide, type Battle, type Unit } from "../combat";
import { useGame, feedback } from "../useGame";
import { Portrait } from "./Portrait";

function Fighter({
  unit: u,
  isActive,
  isTarget,
  onSelect,
}: {
  unit: Unit;
  isActive: boolean;
  isTarget: boolean;
  onSelect: () => void;
}) {
  const a = animal(u.id);
  return (
    <Button
      variant="plain"
      className={
        "unit " + (u.isEnemy ? "enemy " : "") + (isActive ? "acting" : "")
      }
      disabled={!u.hp || !u.isEnemy}
      aria-pressed={isTarget}
      onClick={onSelect}
    >
      <motion.span
        key={u.hp}
        initial={{ x: 0 }}
        animate={{ x: u.hp < u.max ? [0, -5, 6, -3, 0] : 0 }}
        transition={{ duration: 0.22 }}
      >
        <Portrait id={u.id} />
      </motion.span>
      <strong>{a.name}</strong>
      <Progress label={a.name + " HP"} value={(u.hp / u.max) * 100} />
      <span className="life">
        {u.hp} / {u.max} <Zap size={15} fill={u.energy ? "#ffc144" : "none"} />
      </span>
      <motion.span
        className="effects"
        key={JSON.stringify(u.effects)}
        initial={{ scale: 0.88 }}
        animate={{ scale: 1 }}
      >
        {!u.hp
          ? "KO"
          : Object.entries(u.effects).map(([key, value]) => (
              <Badge key={key}>
                {key} {value > 1 ? value : ""}
              </Badge>
            ))}
        {u.hp > 0 && u.shield > 0 && <Badge>Shield {u.shield}</Badge>}
      </motion.span>
    </Button>
  );
}
export function Arena({ fight: b }: { fight: Battle }) {
  const { save, play, reward, leave, enter } = useGame();
  const [isAuto, setAuto] = useState(false);
  const [selected, setSelected] = useState(-1);
  const actor = b.units[b.turn];
  const info = animal(actor.id);
  const target = b.units[selected]?.hp
    ? selected
    : b.units.findIndex((u) => u.isEnemy && u.hp > 0);
  const isWaiting = !!b.outcome || actor.isEnemy || isAuto;
  useEffect(() => {
    if (b.outcome || (!actor.isEnemy && !isAuto)) return;
    const timer = setTimeout(
      () => {
        const choice = decide(b);
        feedback(save.sound, 155);
        play(choice.action, choice.target);
      },
      isAuto ? 360 : 850,
    );
    return () => clearTimeout(timer);
  }, [actor, b, isAuto, play, save.sound]);
  const isWin = b.outcome === "Victory";
  return (
    <main className={"arena biome" + stages[b.stage].tier}>
      <section className="toolbar">
        <Button variant="icon" aria-label="Leave battle" onClick={leave}>
          <Flag />
        </Button>
        <h2>{stages[b.stage].name}</h2>
        <label>
          Auto
          <Switch checked={isAuto} onCheckedChange={setAuto} />
        </label>
      </section>
      <div className="teams">
        {[false, true].map((side) => (
          <section key={String(side)}>
            <h3>{side ? "Rivals" : "Your squad"}</h3>
            <div>
              {b.units
                .filter((u) => u.isEnemy === side)
                .map((u) => (
                  <Fighter
                    key={u.slot}
                    unit={u}
                    isActive={!b.outcome && u.slot === b.turn}
                    isTarget={u.slot === target && !b.outcome}
                    onSelect={() => setSelected(u.slot)}
                  />
                ))}
            </div>
          </section>
        ))}
      </div>
      <Card className="controls">
        {b.outcome ? (
          <>
            <h2>
              {b.outcome} · +{reward} tokens
            </h2>
            <div className="flex gap-3 justify-center mt-4 flex-wrap">
              <Button variant="outline" onClick={leave}>
                Campaign
              </Button>
              <Button
                onClick={() => {
                  setSelected(-1);
                  enter(isWin && b.stage < 17 ? b.stage + 1 : b.stage);
                }}
              >
                {isWin && b.stage < 17 ? "Next battle" : "Fight again"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p aria-live="polite">
              Round {b.round} ·{" "}
              {actor.isEnemy
                ? "Rival turn"
                : isAuto
                  ? "Auto battle"
                  : "Your turn"}{" "}
              · <b>{info.name}</b>
            </p>
            {b.units.some((u) => u.hp && u.effects.Enrage) && (
              <strong className="text-red-400">
                Enraged! Boss uses stronger skills every turn.
              </strong>
            )}
            <div className="actions">
              <Button
                disabled={isWaiting}
                onClick={() => play("basic", target)}
              >
                <Swords /> Basic attack
              </Button>
              <Button
                variant="outline"
                disabled={isWaiting || !actor.energy}
                onClick={() => play("skill", target)}
              >
                <Zap />
                {info.skill}
              </Button>
              <Button
                variant="outline"
                disabled={isWaiting}
                onClick={() => play("defend", target)}
              >
                <Shield />
                Defend
              </Button>
            </div>
            <p>
              {actor.energy
                ? info.description
                : "Basic attacks charge your signature. Defend blocks 40% damage."}
            </p>
            <small>
              Choose a rival to target · {animal(b.units[target].id).name}
            </small>
          </>
        )}
      </Card>
      <div className="log" role="log">
        {b.log.slice(0, 4).join("  /  ")}
      </div>
    </main>
  );
}
