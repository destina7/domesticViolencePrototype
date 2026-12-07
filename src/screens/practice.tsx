import { useEffect, useRef } from "react";
import { Button, CheckMark, Heading } from "../ui";

/*
 * Parts shared by the two guided practices: tap the progress bar to open Nura (screens/practice-tap.tsx) and hold it
 * to record in secret (screens/practice-hold.tsx). Both are opened from setup (Your private way in → Try now) and from
 * Settings → Practice, and both use the real Bloom screen with a practice strip on top.
 */

/** A short buzz on Android when a gesture works. iPhones do not let websites vibrate, so nothing happens there. */
export function buzz() {
  try { navigator.vibrate?.(60); } catch { /* not supported */ }
}

/** The strip above Bloom: Back, and which round this is. Above Bloom, so it never sits on the cover app's own title. */
export function PracticeStrip({ round, onBack }: { round: 1 | 2 | null; onBack: () => void }) {
  return (
    <div className="flex items-center justify-between shrink-0 px-[12px] pt-[4px] w-full max-w-[560px] mx-auto">
      <button data-practice-back onClick={onBack}
        className="flex items-center gap-[4px] h-[36px] pl-[6px] pr-[12px] rounded-full f-m text-[13px] text-[#1a1a1a] hover:bg-[#ebebeb]">
        <span data-symbol aria-hidden className="material-symbols-outlined leading-none" style={{ fontSize: 20 }}>arrow_back</span>
        Back
      </button>
      {round && (
        <span data-practice-label className="f-m text-[11px] tracking-[0.6px] uppercase text-[#999]">Practice · {round} of 2</span>
      )}
    </div>
  );
}

const CELEBRATE_MS = 1800;   // how long the "That's it" and "You're ready" screens stay before moving on

/**
 * The screens between and after the two rounds, shared by both practices.
 * "That's it" (after round 1) moves on to "Now without help" by itself; "You're ready" (after round 2) leaves by itself.
 */
export function PracticeEnd({ phase, nice, next, done, onNext, onTry, onExit }: {
  phase: "nice" | "next" | "done"; nice: string; next: string; done: string;
  onNext: () => void; onTry: () => void; onExit: () => void;
}) {
  const go = useRef({ onNext, onExit });
  go.current = { onNext, onExit };
  useEffect(() => {
    if (phase === "next") return;
    const id = window.setTimeout(() => (phase === "nice" ? go.current.onNext() : go.current.onExit()), CELEBRATE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center gap-[16px] min-h-0 px-[24px] w-full max-w-[560px] mx-auto text-center">
      {phase === "nice" && (
        <>
          <CheckMark size={72} />
          <Heading>That's it</Heading>
          <p className="f-r text-[14px] text-[#666]">{nice}</p>
        </>
      )}
      {phase === "next" && (
        <>
          <Heading>Now without help</Heading>
          <p className="f-r text-[14px] text-[#666]">{next}</p>
          <div className="w-full flex flex-col gap-[10px] mt-[8px]">
            <Button onClick={onTry}>Try it</Button>
            <Button variant="secondary" onClick={onExit}>Back to setup</Button>
          </div>
        </>
      )}
      {phase === "done" && (
        <>
          <CheckMark size={72} />
          <Heading>You're ready</Heading>
          <p className="f-r text-[14px] text-[#666]">{done}</p>
        </>
      )}
    </main>
  );
}
