"use client";
import { useEffect, useState } from "react";
import {
  Settings,
  Volume2,
  VolumeX,
  Coins,
  Download,
  RotateCcw,
} from "lucide-react";
import { MotionConfig } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/Dialog";
import { initial, type Save } from "../progress";
import { useGame, feedback } from "../useGame";
import { Starter } from "./Starter";
import { Hub } from "./Hub";
import { Arena } from "./Arena";

function _exportSave(save: Save) {
  const link = document.createElement("a");
  link.download = "wild-apex.json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(save, null, 2)], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function Game() {
  const { save, update, fight, leave, warning } = useGame();
  const [isOpen, setOpen] = useState(false);
  const [isReset, setReset] = useState(false);
  const [hasError, setError] = useState(false);
  const [isReady, setReady] = useState(false);
  useEffect(() => {
    function handleError() {
      setError(true);
    }
    window.addEventListener("save-failed", handleError);
    void useGame.persist.rehydrate();
    setReady(true);
    return () => window.removeEventListener("save-failed", handleError);
  }, []);
  const Audio = save.sound ? Volume2 : VolumeX;
  return (
    <MotionConfig reducedMotion={save.motion ? "user" : "always"}>
      <div
        inert={!isReady}
        className={"game " + (save.motion ? "" : "still")}
        onClickCapture={(e) => {
          if (e.target instanceof Element && e.target.closest("button"))
            feedback(save.sound);
        }}
      >
        <header>
          <div className="logo display">
            <svg
              width="45"
              height="43"
              viewBox="0 0 50 45"
              fill="currentColor"
              aria-hidden
            >
              <path d="M0 42 11 10 23 3 6 37ZM12 45 25 7 37 0 19 39ZM27 42 39 10 50 4 33 37Z" />
            </svg>
            Wild<span>Apex</span>
          </div>
          <div className="flex items-center gap-3">
            {!!save.owned.length && (
              <span className="coins">
                <Coins size={19} />
                {save.tokens}
              </span>
            )}
            <Button
              variant="icon"
              aria-label={save.sound ? "Mute sound" : "Enable sound"}
              onClick={() => update({ ...save, sound: !save.sound })}
            >
              <Audio />
            </Button>
            <Dialog
              open={isOpen}
              onOpenChange={(v) => {
                setOpen(v);
                setReset(false);
              }}
            >
              <DialogTrigger asChild>
                <Button variant="icon" aria-label="Settings">
                  <Settings />
                </Button>
              </DialogTrigger>
              <DialogContent
                title="Settings"
                description="Progress saves in this browser after each battle."
              >
                <label>
                  Sound effects
                  <Switch
                    checked={save.sound}
                    onCheckedChange={(sound) => update({ ...save, sound })}
                  />
                </label>
                <label>
                  Battle animations
                  <Switch
                    checked={save.motion}
                    onCheckedChange={(motion) => update({ ...save, motion })}
                  />
                </label>
                <Button variant="outline" onClick={() => _exportSave(save)}>
                  <Download /> Export save
                </Button>
                {isReset ? (
                  <>
                    <p>Erase all progress and choose a new starter?</p>
                    <Button
                      onClick={() => {
                        leave();
                        update(initial);
                        setOpen(false);
                        setReset(false);
                      }}
                    >
                      Erase progress
                    </Button>
                    <Button variant="outline" onClick={() => setReset(false)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button variant="ghost" onClick={() => setReset(true)}>
                    <RotateCcw size={16} /> Reset progress
                  </Button>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </header>
        {(warning || hasError) && (
          <p role="alert">
            {hasError
              ? "Storage issue. Export your progress before leaving."
              : warning}
          </p>
        )}
        {!save.owned.length ? (
          <Starter />
        ) : fight ? (
          <Arena fight={fight} />
        ) : (
          <Hub />
        )}
      </div>
    </MotionConfig>
  );
}
