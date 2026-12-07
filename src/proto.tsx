import { useEffect, useState } from "react";
import { Label } from "./ui";
import type { Options } from "./data";

export type Jump = "warn" | "signin" | "coverApp" | "home" | "case" | "caseEmpty" | "resources" | "settings";

type Row<K extends keyof Options> = { key: K; title: string; choices: [Options[K], string][] };

const ROWS: Row<keyof Options>[] = [
  { key: "scheme", title: "Colour scheme", choices: [["none", "A · None"], ["recommended", "B · Recommended"], ["chayn", "C · Chayn"], ["veiligthuis", "D · Veilig Thuis"], ["earth", "E · Earth"], ["forest", "F · Forest"]] },
  { key: "rule", title: "60-30-10 version", choices: [["colour", "A · Colour"], ["hierarchy", "B · Hierarchy"]] },
  { key: "hide", title: "Hide button (A · Colour)", choices: [["split", "A · Split pill"], ["circle", "B · Separate circle"]] },
  { key: "micDot", title: "Mic Toggle", choices: [["fake", "Fake dot"], ["real", "Real dot"]] },
  { key: "sim", title: "Show next failure", choices: [["off", "Off"], ["mic", "Mic denied"], ["camera", "Camera denied"], ["upload", "Not saved"], ["password", "Sign-in failed"]] },
] as Row<keyof Options>[];

const JUMPS: [Jump, string][] = [
  ["warn", "Setup"], ["signin", "Sign in"], ["coverApp", "Cover app (quick exit)"], ["home", "Home"], ["case", "Record"], ["caseEmpty", "Record, empty"],
  ["resources", "Resources"], ["settings", "Settings"],
];

const pill = "border-[1.5px] rounded-full px-[10px] py-[3px] f-m text-[12px]";

/**
 * Facilitator-only menu. Closed by default and invisible to participants.
 * Open it with the P key, or by tapping the top-left corner of the page three times quickly.
 */
export function HiddenMenu({ opt, setOpt, jump, reset }: {
  opt: Options; setOpt: (o: Options) => void; jump: (j: Jump) => void; reset: () => void;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "p" || e.key === "P") setOpen((o) => !o);
      if (e.key === "Escape") setOpen(false);
    };
    let taps: number[] = [];
    const onTap = (e: PointerEvent) => {
      if (e.clientX > 60 || e.clientY > 60) { taps = []; return; }
      const now = Date.now();
      taps = [...taps.filter((t) => now - t < 800), now];
      if (taps.length >= 3) { taps = []; setOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onTap, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onTap, true);
    };
  }, []);
  if (!open) return null;

  return (
    <aside data-facilitator className="fixed left-[12px] top-[12px] z-[70] w-[300px] max-w-[calc(100vw-24px)] max-h-[calc(100dvh-24px)] overflow-y-auto bg-white border-2 border-[#1a1a1a] rounded-[16px] p-[16px] flex flex-col gap-[10px] shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
      <div className="flex items-center justify-between">
        <p className="f-s text-[14px]">Test options</p>
        <button onClick={() => setOpen(false)} className="f-m text-[12px] text-[#666] border-[1.5px] border-[#c7c7c7] rounded-full px-[10px] py-[2px]">Close</button>
      </div>
      <p className="f-r text-[11px] text-[#666]">Hidden from participants. Press P or tap the top-left corner 3 times to toggle.</p>

      {ROWS.map((r) => {
        // The Hide button options only apply to the colour version (the floating glass nav): greyed out otherwise.
        const off = r.key === "hide" && opt.rule !== "colour";
        return (
        <div key={r.key} className={`flex flex-col gap-[6px] ${off ? "opacity-40" : ""}`} aria-disabled={off || undefined}>
          <Label>{r.title}</Label>
          {r.key === "sim" && <p className="f-r text-[11px] text-[#666]">A failure shows once, the next time the participant triggers it, then switches itself off.</p>}
          {r.key === "scheme" && <p className="f-r text-[11px] text-[#666]">A: no colour, the greyscale look tested so far. B: the palette from the trauma-informed colour research (oatmeal background, muted green, blue for buttons, red only for Call 112). C and D: the colours of Chayn and Veilig Thuis, as used on their websites. E (Earth): a warmer option from the colour research, with linen, ochre and clay-brown buttons. F (Forest): ochre accents on an off-white background, with forest-green buttons.</p>}
          {r.key === "rule" && <p className="f-r text-[11px] text-[#666]">Two versions of every screen, each applying the 60-30-10 colour rule a different way, to see which users prefer. A · Colour: 60 neutrals, 30 green, 10 blue (on Home: three blue buttons, the green glass nav). B · Hierarchy: 60 background, 30 cards and buttons, 10 accent (on Home: one blue button, the plain nav). Use a colour scheme (B to F) to see the difference.</p>}
          {r.key === "hide" && <p className="f-r text-[11px] text-[#666]">Only with version A · Colour (the floating glass nav); greyed out otherwise. Hide leaves Nura, so it is set apart from the tabs. A: one glass pill split in two, the inner corners squared. B: its own round glass button next to the tab pill.</p>}
          {r.key === "micDot" && <p className="f-r text-[11px] text-[#666]">The dot that shows while Nura records (also the hidden recording from holding Bloom's progress bar). Fake: a drawn "● rec" in the status bar, only in the desktop phone frame. Real: opens the actual microphone so the phone shows its own dot (orange on iPhone). Nothing is saved. The browser asks for the mic the first time: allow it before the participant starts. Kept on Reset.</p>}
          <div className="flex flex-wrap gap-[6px]">
            {r.choices.map(([v, l]) => (
              <button key={String(v)} disabled={off} onClick={() => setOpt({ ...opt, [r.key]: v })}
                className={`${pill} ${opt[r.key] === v ? "bg-[#1a1a1a] border-[#1a1a1a] text-white" : "border-[#c7c7c7]"} ${off ? "cursor-not-allowed" : opt[r.key] === v ? "" : "hover:border-[#1a1a1a]"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        );
      })}

      <Label>Jump to</Label>
      <div className="flex flex-wrap gap-[6px]">
        {JUMPS.map(([j, l]) => (
          <button key={j} onClick={() => { jump(j); setOpen(false); }}
            className={`${pill} border-[#c7c7c7] hover:border-[#1a1a1a]`}>{l}</button>
        ))}
      </div>

      <button onClick={() => { reset(); setOpen(false); }}
        className="border-[1.5px] border-[#1a1a1a] rounded-[12px] py-[6px] f-s text-[12px] hover:bg-[#f5f5f5]">Reset for the next participant</button>
    </aside>
  );
}
