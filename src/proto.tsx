import { useEffect, useRef, useState } from "react";
import { Label } from "./ui";
import { SCHEME_DESIGNS } from "./data";
import type { Options, Perm, Perms } from "./data";

export type Jump = "warn" | "perms" | "signin" | "coverApp" | "home" | "case" | "caseEmpty" | "resources" | "settings";

type Row<K extends keyof Options> = { key: K; title: string; choices: [Options[K], string][] };

const ROWS: Row<keyof Options>[] = [
  { key: "scheme", title: "Colour scheme", choices: [["none", "None"], ["recommended", "A · Recommended"], ["experimental", "B · Experimental"],
    ["chayn", "C · Chayn"], ["bloom", "D · Bloom"], ["veiligthuis", "E · Veilig Thuis"], ["refuge", "F · Refuge"]] },
  { key: "filter", title: "Saved filter", choices: [["buttons", "A · Two buttons"], ["card", "B · One button"], ["row", "C · Place row"]] },
  { key: "sim", title: "Show next failure", choices: [["off", "Off"], ["mic", "Mic denied"], ["camera", "Camera denied"], ["upload", "Not saved"], ["password", "Sign-in failed"]] },
] as Row<keyof Options>[];

const JUMPS: [Jump, string][] = [
  ["warn", "Setup"], ["perms", "Allow recording"], ["signin", "Sign in"], ["coverApp", "Cover app (quick exit)"], ["home", "Home"], ["case", "Saved"], ["caseEmpty", "Saved, empty"],
  ["resources", "Resources"], ["settings", "Settings"],
];

const pill = "border-[1.5px] rounded-full px-[10px] py-[3px] f-m text-[12px]";

/**
 * Facilitator-only menu. Closed by default and invisible to participants.
 * Open it with the P key, or by tapping the top-left corner of the page three times quickly.
 */
const PERMS: [Perm, string][] = [["ask", "Not asked yet"], ["granted", "Allowed"], ["blocked", "Refused"]];

export function HiddenMenu({ opt, setOpt, jump, reset, perms, setPerms }: {
  opt: Options; setOpt: (o: Options) => void; jump: (j: Jump) => void; reset: () => void; perms: Perms; setPerms: (p: Perms) => void;
}) {
  const [open, setOpen] = useState(false);
  // Read by the key handler, which is set up once: ← and → step through the colour schemes while the menu is open.
  const live = useRef({ open, opt, setOpt });
  live.current = { open, opt, setOpt };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "p" || e.key === "P") setOpen((o) => !o);
      if (e.key === "Escape") setOpen(false);
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && live.current.open) {
        const { opt: o, setOpt: set } = live.current;
        const n = SCHEME_DESIGNS.length;
        const i = (SCHEME_DESIGNS.indexOf(o.scheme) + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
        set({ ...o, scheme: SCHEME_DESIGNS[i] });
        e.preventDefault();
      }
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
        return (
        <div key={r.key} className="flex flex-col gap-[6px]">
          <Label>{r.title}</Label>
          {r.key === "sim" && <p className="f-r text-[11px] text-[#666]">A failure shows once, the next time the participant triggers it, then switches itself off.</p>}
          {r.key === "scheme" && <p className="f-r text-[11px] text-[#666]">None: no colour, the greyscale look tested first. A: the palette from the trauma-informed colour research (oatmeal background, muted green, blue for buttons, red only for Call 112). B: dark, after the iPhone Calculator (dark greys, light grey, bright orange for actions), so the orange recording dot on iPhone stands out less. C to F: the colours of Chayn, Bloom by Chayn, Veilig Thuis and Refuge, as used on their websites. ← and → step through the schemes while this menu is open.</p>}
          {r.key === "filter" && <p className="f-r text-[11px] text-[#666]">A: Date and Place buttons above the list. B: one Filter button above the list that opens both. C: every group (place and date) as a button in a row that scrolls sideways, with a calendar button for the date.</p>}
          <div className="flex flex-wrap gap-[6px]">
            {r.choices.map(([v, l]) => (
              <button key={String(v)} onClick={() => setOpt({ ...opt, [r.key]: v })}
                className={`${pill} ${opt[r.key] === v ? "bg-[#1a1a1a] border-[#1a1a1a] text-white" : "border-[#c7c7c7]"} ${opt[r.key] === v ? "" : "hover:border-[#1a1a1a]"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        );
      })}

      <Label>Microphone and camera</Label>
      <p className="f-r text-[11px] text-[#666]">What the phone allows Nura (simulated, for both). Not asked yet: Nura shows the phone's pop-up when it needs one. Refused: only the phone's settings can change it. Reset sets it back to Not asked yet.</p>
      <div className="flex flex-wrap gap-[6px]">
        {PERMS.map(([v, l]) => {
          const on = perms.mic === v && perms.camera === v;
          return (
            <button key={v} onClick={() => setPerms({ mic: v, camera: v })}
              className={`${pill} ${on ? "bg-[#1a1a1a] border-[#1a1a1a] text-white" : "border-[#c7c7c7] hover:border-[#1a1a1a]"}`}>{l}</button>
          );
        })}
      </div>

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
