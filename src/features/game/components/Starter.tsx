import { useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  ShieldHalf,
  Swords,
  Zap,
  Skull,
  Flame,
  Wind,
  Bone,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { animals, type Id } from "../catalog";
import { start } from "../progress";
import { useGame } from "../useGame";
import { Portrait } from "./Portrait";

export function Starter() {
  const [selected, setSelected] = useState<Id>("boar");
  const { save, update } = useGame();
  return (
    <main className="starter">
      <div className="intro">
        <h1>
          Choose your <em>starter</em>
        </h1>
        <p>
          Pick your first fighter. Recruit the others with tokens earned in
          battle.
        </p>
      </div>
      <div className="choices">
        {animals.slice(0, 3).map((a, i) => {
          const Icon = [Flame, Wind, Bone][i],
            Role = i === 2 ? Skull : ShieldHalf;
          return (
            <Button
              variant="plain"
              key={a.id}
              className={"choice " + a.id}
              aria-pressed={selected === a.id}
              onClick={() => setSelected(a.id)}
            >
              <span className="art">
                <Portrait id={a.id} />
              </span>
              <Badge className="tier">Tier 1</Badge>
              <span className="tick">
                {selected === a.id && <Check strokeWidth={4} size={18} />}
              </span>
              <span className="detail">
                <span className="display name">{a.name}</span>
                <span className="role">
                  <Role size={15} />
                  {a.role}
                </span>
                <span className="stats">
                  <span title="Health">
                    <Heart />
                    {a.hp}
                  </span>
                  <span title="Attack">
                    <Swords />
                    {a.attack}
                  </span>
                  <span title="Speed">
                    <Zap />
                    {a.speed}
                  </span>
                </span>
                <span className="signature">
                  <Icon />
                  <strong>{a.skill}</strong>
                </span>
                <span className="hint">{a.description}</span>
              </span>
            </Button>
          );
        })}
      </div>
      <Button className="confirm" onClick={() => update(start(save, selected))}>
        Confirm starter <ArrowRight strokeWidth={3} />
      </Button>
    </main>
  );
}
