"use client";

// The dark home: one full-window WebGL scene, and nothing to read. The page's words stay in the markup for screen
// readers and search, and show only where the scene can't run (no JS, no WebGL 2). globals.css ("The dark home")
// restyles the shared header and footer to float over it.

import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/motion";
import { onSound } from "@/lib/sound";
import { createDrone, type Drone } from "./drone";
import { createStage, type Stage } from "./stage";

const SCENES = {
  watcher: { load: () => import("./watcher").then((m) => m.watcher), hz: 55, hint: "It follows you. Press and hold to be swallowed." },
  descent: { load: () => import("./descent").then((m) => m.descent), hz: 36.7, hint: "Scroll to fall. Press and hold to let go." },
};
export type SceneName = keyof typeof SCENES;

const QUIET_AFTER = 4500; // ms without a move before the header and footer fade

export function Abyss({ scene, children }: { scene: SceneName; children: React.ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const box = boxRef.current, hint = hintRef.current;
    if (!box || !hint) return;
    // while the choice is open, /#watcher and /#descent show either one; drop this once it is made
    const asked = location.hash.slice(1);
    const { load, hz, hint: words } = SCENES[asked in SCENES ? (asked as SceneName) : scene];
    const still = reducedMotion(), coarse = matchMedia("(pointer: coarse)").matches;
    const leaving = new AbortController();
    const { signal } = leaving;
    let stage: Stage | null = null, canvas: HTMLCanvasElement | null = null, drone: Drone | null = null;
    let quiet = 0, losses = 0;

    hint.textContent = still ? "A still frame, because your device asks for less motion." : coarse ? words.replace("Scroll", "Swipe") : words;

    const clear = () => {
      const [s, c] = [stage, canvas];
      stage = canvas = null; // first, so that the context we drop here isn't taken for a lost one
      s?.destroy();
      c?.remove();
    };
    const off = () => {
      clear();
      box.dataset.state = "off";
    };

    async function start() {
      try {
        const make = await load();
        if (signal.aborted) return;
        // a canvas per run: a context that was lost or let go can't be had again from the same one
        const el = (canvas = document.createElement("canvas"));
        el.setAttribute("aria-hidden", "true");
        el.addEventListener("webglcontextlost", () => {
          if (el !== canvas) return;
          clear();
          if (++losses < 3) void start();
          else off();
        });
        box!.prepend(el);
        stage = createStage(el, make, {
          still,
          onReady: () => void (box!.dataset.state = "on"),
          onPress: (down) => drone?.press(down),
          onFrame(input) {
            drone?.move(input);
            if (input.hold > 0.5) box!.dataset.tried = "";
          },
          onError: (error) => {
            console.error("The home scene stopped:", error);
            off();
          },
        });
        if (!stage) off();
      } catch (error) {
        console.error("The home scene did not start:", error);
        if (!signal.aborted) off();
      }
    }
    void start();
    addEventListener("hashchange", () => location.reload(), { signal });

    const unsubscribe = onSound((on, ac) => {
      drone?.stop();
      drone = on && ac ? createDrone(ac, hz) : null;
    });

    // the header and footer step back while nobody moves; a touch screen has no hover to bring them back with
    const wake = () => {
      clearTimeout(quiet);
      delete box.dataset.quiet;
      quiet = window.setTimeout(() => void (box.dataset.quiet = ""), QUIET_AFTER);
    };
    if (!coarse && !still) {
      wake();
      for (const type of ["pointermove", "pointerdown", "keydown", "focusin"]) addEventListener(type, wake, { signal });
    }

    return () => {
      leaving.abort();
      clearTimeout(quiet);
      unsubscribe();
      drone?.stop();
      clear();
      for (const key of ["state", "tried", "quiet"]) delete box.dataset[key];
    };
  }, [scene]);

  return (
    <div className="abyss" ref={boxRef}>
      <div className="abyss-say">{children}</div>
      <p className="lab abyss-hint" ref={hintRef} />
    </div>
  );
}
