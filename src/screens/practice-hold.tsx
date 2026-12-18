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
 * Round 2, "Now without help": no tips, no halo, nothing that reacts to a miss. Only Back stays.
 */

const HINT_AFTER_MS = 1500;  // round 1: no touch for this long → show the hint
const DONE_DELAY_MS = 500;   // after the hold works, a short pause before "That's it"

type Phase = "play" | "nice" | "next" | "done";
type Tip = "hint" | "holding" | "short" | "elsewhere" | null;

const TIPS: Record<Exclude<Tip, null>, string> = {
  hint: "Hold the progress bar for 3 seconds",
  holding: "Keep holding…",
  short: "Hold it a bit longer: 3 seconds",
  elsewhere: "Hold the progress bar, here",
};

/** `onExit(learned)`: learned is true once round 1 was done, so setup can mark the card as tried. */
export function HoldPractice({ cover, toast, onExit }: { cover: string; toast: (t: string) => void; onExit: (learned: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>("play");
  const [round, setRound] = useState<1 | 2>(1);
  const [tip, setTip] = useState<Tip>(null);
  const learned = useRef(false);
  const exit = useRef(onExit);
  exit.current = onExit;
  const s = useRef({ holding: false, lastTouch: 0, done: false });
  // After the hold the ring turns orange and the card shows a focus session here too, so people learn what it means.
  const [held, setHeld] = useState(false);

  // One round: wait for a 3 s hold on the ring. Hints appear when nobody is touching it.
  useEffect(() => {
    if (phase !== "play") return;
    Object.assign(s.current, { holding: false, lastTouch: performance.now(), done: false });
    setTip(null);
    const id = window.setInterval(() => {
      const t = s.current;
      if (t.done || t.holding) return;
      const idle = performance.now() - t.lastTouch;
      if (round === 1 && idle > HINT_AFTER_MS) setTip((x) => x ?? "hint");
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, round]);

  // The ring itself times the hold (the same 3 s as the real thing) and buzzes when it starts the recording.
  const onRingHold = () => {
    const t = s.current;
    if (t.done) return;
    Object.assign(t, { done: true, holding: false });
    setTip(null);
    setHeld(true);
    window.setTimeout(() => {
      if (round === 1) learned.current = true;
      setPhase(round === 1 ? "nice" : "done");
    }, DONE_DELAY_MS);
  };

  // A finger down on the ring starts a hold; anywhere else (but Back) gets pointed back to the ring in round 1.
  const onPointerDown = (e: React.PointerEvent) => {
    const t = s.current;
    const el = e.target as Element;
    if (t.done || el.closest("[data-back-pill]")) return;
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
    t.lastTouch = performance.now();
    if (round === 1) setTip("short");
  };

  const strip = <PracticeStrip round={phase === "play" ? round : null} onBack={() => exit.current(learned.current)} />;

  if (phase !== "play") {
    return (
      <>
        {strip}
        <PracticeEnd phase={phase} onNext={() => setPhase("next")}
          onTry={() => { setHeld(false); setRound(2); setPhase("play"); }} onExit={() => exit.current(true)}
          nice="Holding the progress bar for 3 seconds starts a recording in secret. The bar turns orange and shows a focus session, so you know it is recording."
          next={`This time it looks like the real thing: no tips. Hold the progress bar in ${cover} for 3 seconds.`}
          done={`Whenever you're in ${cover}, hold the progress bar for 3 seconds to record in secret. Stop it in Nura when you're safe.`} />
      </>
    );
  }

  const guided = round === 1;
  // Round 1 pulses a halo around the ring while waiting or after a mistake, to point at it.
  const pulse = guided && (tip === "hint" || tip === "short" || tip === "elsewhere");
  // Round 2 shows no tips at all: it works like the real thing.
  const shown = guided ? tip : null;

  const overlay = (
    <>
      {pulse && (
        // 8 px around the ring
        <svg aria-hidden viewBox="0 0 80 80" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[80px] pointer-events-none">
          <circle cx="40" cy="40" r="37" fill="none" stroke="#c7c7c7" strokeWidth="3" style={{ animation: "cue-pulse 1.2s ease-in-out infinite" }} />
        </svg>
      )}
      {/* Tooltip above the ring (the ring sits at the bottom of the screen), its arrow pointing down at it. Left-aligned
          to the ring: centred, it would run off the screen. */}
      {shown && (
        <span data-practice-tip role="status" className="absolute left-[-6px] bottom-[calc(100%+14px)] z-10 w-max max-w-[280px] pointer-events-none rounded-[10px] px-[12px] py-[7px] text-[13px] bg-[#1a1a1a] text-white f-s">
          {TIPS[shown]}
          <span className="absolute left-[38px] -translate-x-1/2 top-full size-0 border-x-[6px] border-x-transparent border-t-[6px] border-t-[#1a1a1a]" />
        </span>
      )}
    </>
  );

  return (
    <>
      {strip}
      <div className="flex flex-1 flex-col min-h-0" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {/* A short press on the ring also fires a tap: that is handled as letting go too early, above. */}
        <Bloom toast={toast} onRingTap={() => {}} onRingHold={onRingHold} ringOverlay={overlay}
          focus={held ? { seconds: () => 0, running: true } : null} />
      </div>
    </>
  );
}
