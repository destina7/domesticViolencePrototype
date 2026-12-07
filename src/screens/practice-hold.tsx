import { useEffect, useRef, useState } from "react";
import { Bloom } from "./cover";
import { PracticeEnd, PracticeStrip } from "./practice";

/*
 * Guided practice for the hidden recording: hold the progress bar in Bloom for 3 seconds. Opened from setup (Your
 * private way in → Try now) and from Settings → Practice. Like the tap practice (screens/practice-tap.tsx) it is the
 * real Bloom screen with a practice strip on top, and the hold works exactly like the real one (the same ring, the
 * same 3 s, the same buzz on Android). Nothing is recorded here.
 *
 * Round 1, guided: a tooltip points at the ring, says "Keep holding…" while the finger is down, and says what went
 *   wrong when it lets go too early.
 * Round 2, as it really looks: no tooltip. Only after two misses (or a long wait) a quiet nudge appears.
 */

const HINT_AFTER_MS = 1500;  // round 1: no touch for this long → show the hint
const NUDGE_AFTER_MS = 6000; // round 2: no touch for this long → show the quiet nudge
const NUDGE_AFTER_MISSES = 2;
const DONE_DELAY_MS = 500;   // after the hold works, a short pause before "That's it"

type Phase = "play" | "nice" | "next" | "done";
type Tip = "hint" | "holding" | "short" | "elsewhere" | "nudge" | null;

const TIPS: Record<Exclude<Tip, null>, string> = {
  hint: "Hold the progress bar for 3 seconds",
  holding: "Keep holding…",
  short: "Hold it a bit longer: 3 seconds",
  elsewhere: "Hold the progress bar, here",
  nudge: "Not quite. Hold the progress bar for 3 seconds.",
};

/** `onExit(learned)`: learned is true once round 1 was done, so setup can mark the card as tried. */
export function HoldPractice({ cover, toast, onExit }: { cover: string; toast: (t: string) => void; onExit: (learned: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>("play");
  const [round, setRound] = useState<1 | 2>(1);
  const [tip, setTip] = useState<Tip>(null);
  const learned = useRef(false);
  const exit = useRef(onExit);
  exit.current = onExit;
  const s = useRef({ holding: false, misses: 0, lastTouch: 0, done: false });

  // One round: wait for a 3 s hold on the ring. Hints appear when nobody is touching it.
  useEffect(() => {
    if (phase !== "play") return;
    Object.assign(s.current, { holding: false, misses: 0, lastTouch: performance.now(), done: false });
    setTip(null);
    const id = window.setInterval(() => {
      const t = s.current;
      if (t.done || t.holding) return;
      const idle = performance.now() - t.lastTouch;
      if (round === 1 && idle > HINT_AFTER_MS) setTip((x) => x ?? "hint");
      if (round === 2 && (t.misses >= NUDGE_AFTER_MISSES || idle > NUDGE_AFTER_MS)) setTip("nudge");
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, round]);

  // The ring itself times the hold (the same 3 s as the real thing) and buzzes when it starts the recording.
  const onRingHold = () => {
    const t = s.current;
    if (t.done) return;
    Object.assign(t, { done: true, holding: false });
    setTip(null);
    window.setTimeout(() => {
      if (round === 1) learned.current = true;
      setPhase(round === 1 ? "nice" : "done");
    }, DONE_DELAY_MS);
  };

  // A finger down on the ring starts a hold; anywhere else (but Back) gets pointed back to the ring in round 1.
  const onPointerDown = (e: React.PointerEvent) => {
    const t = s.current;
    const el = e.target as Element;
    if (t.done || el.closest("[data-practice-back]")) return;
    t.lastTouch = performance.now();
    if (el.closest("[data-ring]")) {
      t.holding = true;
      if (round === 1) setTip("holding");
    } else if (round === 1) setTip("elsewhere");
  };
  // Letting go before the ring fired is a miss.
  const onPointerUp = () => {
    const t = s.current;
    if (t.done || !t.holding) return;
    t.holding = false;
    t.misses += 1;
    t.lastTouch = performance.now();
    if (round === 1) setTip("short");
    else if (t.misses >= NUDGE_AFTER_MISSES) setTip("nudge");
  };

  const strip = <PracticeStrip round={phase === "play" ? round : null} onBack={() => exit.current(learned.current)} />;

  if (phase !== "play") {
    return (
      <>
        {strip}
        <PracticeEnd phase={phase} onNext={() => setPhase("next")}
          onTry={() => { setRound(2); setPhase("play"); }} onExit={() => exit.current(true)}
          nice="Holding the progress bar for 3 seconds starts a recording in secret. It is waiting for you the next time you open Nura."
          next={`This time it looks like the real thing: no tips. Hold the progress bar in ${cover} for 3 seconds.`}
          done={`Whenever you're in ${cover}, hold the progress bar for 3 seconds to record in secret. Stop it in Nura when you're safe.`} />
      </>
    );
  }

  const guided = round === 1;
  // Round 1 pulses a halo around the ring while waiting or after a mistake, to point at it.
  const pulse = guided && (tip === "hint" || tip === "short" || tip === "elsewhere");
  const shown = tip && (guided || tip === "nudge") ? tip : null;

  const overlay = (
    <>
      {pulse && (
        <svg aria-hidden viewBox="0 0 88 88" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[88px] pointer-events-none">
          <circle cx="44" cy="44" r="41" fill="none" stroke="#c7c7c7" strokeWidth="3" style={{ animation: "cue-pulse 1.2s ease-in-out infinite" }} />
        </svg>
      )}
      {/* Tooltip under the ring, its arrow pointing up at it. Left-aligned to the ring: centred, it would run off the screen. */}
      {shown && (
        <span data-practice-tip role="status" className={`absolute left-[-6px] top-[calc(100%+14px)] z-10 w-max max-w-[280px] pointer-events-none rounded-[10px] px-[12px] py-[7px] text-[13px] ${
          guided ? "bg-[#1a1a1a] text-white f-s" : "bg-white text-[#666] f-r border-[1.5px] border-[#c7c7c7]"}`}>
          {TIPS[shown]}
          {guided && <span className="absolute left-[42px] -translate-x-1/2 bottom-full size-0 border-x-[6px] border-x-transparent border-b-[6px] border-b-[#1a1a1a]" />}
        </span>
      )}
    </>
  );

  return (
    <>
      {strip}
      <div className="flex flex-1 flex-col min-h-0" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {/* A short press on the ring also fires a tap: that is handled as letting go too early, above. */}
        <Bloom name={cover} toast={toast} onRingTap={() => {}} onRingHold={onRingHold} ringOverlay={overlay} />
      </div>
    </>
  );
}
