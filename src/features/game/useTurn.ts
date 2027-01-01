import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { decide, type Action, type Battle } from "./combat";
import { useGame, feedback } from "./useGame";

export interface Sequence {
  before: Battle;
  action: Action;
  target: number;
  duration: number;
}
export function useTurn(b: Battle) {
  const [isAuto, setAuto] = useState(false);
  const [sequence, setSequence] = useState<Sequence>();
  const [selection, setSelection] = useState(-1);
  const prefersReduced = useReducedMotion();
  const hasMotion = useGame((s) => s.save.motion) && !prefersReduced;
  const before = sequence?.before ?? b;
  const actor = before.units[before.turn];
  const target = before.units[selection]?.hp
    ? selection
    : before.units.findIndex((u) => u.isEnemy && u.hp);
  const isWaiting = !!b.outcome || actor.isEnemy || isAuto || !!sequence;

  const begin = useCallback(
    (action: Action, slot: number) => {
      if (sequence || b.outcome || useGame.getState().fight !== b) return;
      if (!hasMotion) {
        useGame.getState().play(action, slot);
        return;
      }
      const duration = isAuto
        ? 670
        : action === "skill"
          ? 1330
          : action === "defend"
            ? 800
            : actor.isEnemy
              ? 940
              : 1120;
      setSequence({ before: b, action, target: slot, duration });
    },
    [sequence, b, actor.isEnemy, isAuto, hasMotion],
  );

  // The store is the sole damage authority. Keep the old turn on screen until landing.
  useEffect(() => {
    if (!sequence) return;
    const { before, action, target, duration } = sequence;
    const impact = setTimeout(() => {
      const state = useGame.getState();
      if (state.fight !== before) return;
      state.play(action, target);
      feedback(
        state.save.sound,
        action === "defend" ? 450 : action === "skill" ? 90 : 155,
      );
    }, duration * 0.43);
    const recovery = setTimeout(() => setSequence(undefined), duration);
    return () => {
      clearTimeout(impact);
      clearTimeout(recovery);
    };
  }, [sequence]);

  useEffect(() => {
    if (sequence || b.outcome || (!actor.isEnemy && !isAuto)) return;
    const timer = setTimeout(
      () => {
        const choice = decide(b);
        begin(choice.action, choice.target);
      },
      isAuto ? 135 : 360,
    );
    return () => clearTimeout(timer);
  }, [actor, b, isAuto, sequence, begin]);

  return {
    hasMotion,
    isAuto,
    setAuto,
    sequence,
    actor,
    target,
    isWaiting,
    begin,
    setSelection,
  };
}
