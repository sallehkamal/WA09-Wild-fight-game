import { useState } from "react";
import {
  Map,
  Users,
  Store,
  Trophy,
  Lock,
  Check,
  Coins,
  Swords,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { animal, animals, stages, missions, BIOMES, type Id } from "../catalog";
import {
  capacity,
  weight,
  deploy,
  price,
  purchase,
  isLocked,
} from "../progress";
import { useGame } from "../useGame";
import { Portrait } from "./Portrait";

const VIEWS = ["Campaign", "Squad", "Shop", "Missions"];
export function Hub() {
  const { save } = useGame();
  const [view, setView] = useState(0);
  return (
    <main className="hub">
      <nav>
        {VIEWS.map((name, i) => {
          const Icon = [Map, Users, Store, Trophy][i];
          return (
            <Button
              variant="plain"
              key={name}
              aria-pressed={view === i}
              onClick={() => setView(i)}
            >
              <Icon size={19} />
              {name}
            </Button>
          );
        })}
      </nav>
      <section className="squad">
        <strong>Squad · {save.squad.length}/3</strong>
        {save.squad.map((id) => (
          <span key={id} title={animal(id).name}>
            <Portrait id={id} />
          </span>
        ))}
        <span className="ml-auto">
          Weight{" "}
          <b>
            {weight(save.squad)} / {capacity(save.cleared)}
          </b>
        </span>
      </section>
      {view === 0 ? (
        <Campaign />
      ) : view === 3 ? (
        <Missions />
      ) : (
        <Collection key={view} isShop={view === 2} />
      )}
    </main>
  );
}

function Campaign() {
  const { save, enter } = useGame();
  const next = Math.min(save.cleared, stages.length - 1);
  const [index, setIndex] = useState(next);
  const [tier, setTier] = useState(stages[next].tier);
  const stage = stages[index];
  return (
    <>
      <div className="tiers">
        {BIOMES.map((name, i) => (
          <Button
            variant="outline"
            key={name}
            aria-pressed={tier === i + 1}
            onClick={() => {
              setTier(i + 1);
              setIndex(
                stages[next].tier === i + 1
                  ? next
                  : stages.findIndex((s) => s.tier === i + 1),
              );
            }}
          >
            Tier {i + 1}
          </Button>
        ))}
      </div>
      <div className="map">
        <Card className="stage-list">
          <h2>{BIOMES[tier - 1]}</h2>
          {stages.map((s, i) =>
            s.tier !== tier ? null : (
              <Button
                key={s.name}
                variant="plain"
                aria-pressed={index === i}
                onClick={() => setIndex(i)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.name}
                {i < save.cleared ? (
                  <Check className="text-green-400" />
                ) : i > save.cleared ? (
                  <Lock />
                ) : (
                  <Swords />
                )}
              </Button>
            ),
          )}
          <p>
            {save.cleared === 18
              ? "Campaign complete! Replay any encounter."
              : save.cleared +
                " of 18 cleared · Clear tiers to raise capacity."}
          </p>
        </Card>
        <Card className={"preview biome" + tier}>
          <div className="pack">
            {stage.enemies.map((id, i) => (
              <Portrait key={i} id={id} />
            ))}
          </div>
          <h2>{stage.name}</h2>
          <p>
            {
              [
                "Targets your lowest-HP fighter.",
                "Watch for early buffs and Venom.",
                "Expect area attacks and lockdowns.",
                "Enrages below 40% HP.",
              ][tier - 1]
            }
          </p>
          <span className="coins">
            <Coins size={18} /> +{tier * 40} on victory
          </span>
          <Button disabled={index > save.cleared} onClick={() => enter(index)}>
            <Swords />
            {index > save.cleared
              ? "Clear " + stages[index - 1].name
              : index < save.cleared
                ? "Replay battle"
                : "Start battle"}
          </Button>
        </Card>
      </div>
    </>
  );
}
function Collection({ isShop }: { isShop: boolean }) {
  const { save, update } = useGame();
  const [draft, setDraft] = useState(save.squad);
  const [notice, setNotice] = useState("");
  function handleToggle(id: Id) {
    const next = draft.includes(id)
      ? draft.filter((item) => item !== id)
      : [...draft, id];
    setDraft(next);
    if (next.length) update(deploy(save, next));
  }
  return (
    <>
      <h2>{isShop ? "Recruit fighters" : "Build your squad"}</h2>
      <p className="mb-4" role="status">
        {notice ||
          (isShop
            ? "Recruits join your collection. Deploy them in Squad."
            : draft.length
              ? "Select a fighter to add or remove it. Changes save automatically."
              : "Choose a replacement to update your squad.")}
      </p>
      <div className="collection">
        {animals
          .filter((a) => isShop || save.owned.includes(a.id))
          .map((a) => {
            const hasFighter = save.owned.includes(a.id);
            const isSelected = draft.includes(a.id);
            const isHeavy = weight([...draft, a.id]) > capacity(save.cleared);
            const locked = isLocked(a.id, save.cleared);
            return (
              <Card key={a.id}>
                <Portrait id={a.id} />
                <div className="p-4 flex flex-col gap-2 grow">
                  <small>
                    Tier {a.tier} · {a.role} · Weight {a.tier + 1}
                  </small>
                  <h3>{a.name}</h3>
                  <small>
                    HP {a.hp} · ATK {a.attack} · DEF {a.defense} · SPD {a.speed}
                  </small>
                  <p className="grow">
                    <strong>{a.skill}</strong>
                    <br />
                    {a.description}
                  </p>
                  {isShop ? (
                    <Button
                      variant="outline"
                      disabled={
                        hasFighter || locked || save.tokens < price(a.id)
                      }
                      onClick={() => {
                        update(purchase(save, a.id));
                        setNotice(a.name + " recruited. Open Squad to deploy.");
                      }}
                    >
                      {hasFighter ? (
                        "Owned"
                      ) : locked ? (
                        "Defeat boss first"
                      ) : (
                        <>
                          <Coins size={16} />
                          Recruit · {price(a.id)}
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      aria-pressed={isSelected}
                      disabled={!isSelected && (isHeavy || draft.length >= 3)}
                      onClick={() => handleToggle(a.id)}
                    >
                      {isSelected
                        ? "Remove"
                        : draft.length >= 3
                          ? "Squad full"
                          : isHeavy
                            ? "Over capacity"
                            : "Deploy"}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
      </div>
    </>
  );
}
function Missions() {
  const { save } = useGame();
  return (
    <>
      <h2>Missions</h2>
      <p>Bonuses are awarded automatically after battle.</p>
      {missions.map(({ title, goal, reward }, i) => (
        <Card key={title} className="mt-4 p-6">
          <div className="flex justify-between items-center mb-3 gap-3">
            <strong>{title}</strong>
            <span className="coins">
              <Coins />
              {reward}
            </span>
          </div>
          <Progress value={(100 * save.missions[i]) / goal} label={title} />
          <p className="mt-2">
            {save.missions[i]} / {goal}{" "}
            {save.missions[i] === goal ? " · Reward collected" : ""}
          </p>
        </Card>
      ))}
    </>
  );
}
