import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { act, battle, type Battle, type Action } from "./combat";
import { initial, saveSchema, settle, type Save } from "./progress";
import { stages } from "./catalog";

interface GameState {
  save: Save;
  fight?: Battle;
  reward: number;
  warning: string;
  update: (save: Save) => void;
  enter: (stage: number) => void;
  leave: () => void;
  play: (action: Action, target: number) => void;
}
const warning = "Your save could not be loaded. New progress will replace it.";
export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      save: initial,
      reward: 0,
      warning: "",
      update: (save) => set({ save: saveSchema.parse(save) }),
      enter: (stage) => {
        const { save } = get();
        if (stages[stage] && stage <= save.cleared && save.squad.length)
          set({ fight: battle(save.squad, stage), reward: 0 });
      },
      leave: () => set({ fight: undefined }),
      play: (action, target) => {
        const { save, fight } = get();
        if (!fight || fight.outcome) return;
        const next = act(fight, action, target, Math.random());
        if (!next.outcome) return set({ fight: next });
        const flawless = next.units.every((u) => u.isEnemy || u.hp > 0);
        const after = settle(
          save,
          next.stage,
          next.outcome === "Victory",
          flawless,
          next.stacks,
        );
        set({ save: after, fight: next, reward: after.tokens - save.tokens });
      },
    }),
    {
      name: "wild-apex-v1",
      skipHydration: true,
      storage: createJSONStorage(() => ({
        getItem: (key) => {
          try {
            return window.localStorage.getItem(key);
          } catch {
            return null;
          }
        },
        setItem: (key, value) => {
          try {
            window.localStorage.setItem(key, value);
          } catch {
            window.dispatchEvent(new Event("save-failed"));
          }
        },
        removeItem: (key) => window.localStorage.removeItem(key),
      })),
      partialize: (s) => ({ save: s.save }),
      merge: (stored, current) => {
        if (!stored) return current;
        const parsed = saveSchema.safeParse(
          (stored as { save?: unknown }).save,
        );
        return parsed.success
          ? { ...current, save: parsed.data }
          : { ...current, warning };
      },
      onRehydrateStorage: () => (_, error) => {
        if (error) window.dispatchEvent(new Event("save-failed"));
      },
    },
  ),
);
let audio: AudioContext | undefined;
export function feedback(isEnabled: boolean, frequency = 320) {
  if (!isEnabled || !window.AudioContext) return;
  audio ??= new AudioContext();
  const oscillator = audio.createOscillator(),
    gain = audio.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    60,
    audio.currentTime + 0.14,
  );
  gain.gain.setValueAtTime(0.13, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.16);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.17);
}
