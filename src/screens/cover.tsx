import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Body, Chip, Field, Label, ListItem, Switch, TopBar, fmtTime } from "../ui";
import { HABITS } from "../data";
import type { CoverSettings, Habit, HabitIcon } from "../data";

// The cover app: what anyone sees after quick exit, or when they open the app without the way in.
// It must never say "Nura". An ordinary habit tracker that works, so it holds up when someone pokes around in it.
// The look follows the app's default cover design (B · Figma style): a greeting on a coloured block, a card per habit
// with a round check, and the card with the progress ring pinned above the cover app's own tabs.

/**
 * The cover app's state, kept by App so it is still there the next time the cover app opens (also from the practices):
 * the habits and its own settings.
 */
export type CoverState = {
  habits: Habit[];
  setHabits: (f: (h: Habit[]) => Habit[]) => void;
  settings: CoverSettings;
  setSettings: (s: CoverSettings) => void;
};
export const CoverContext = createContext<CoverState>({
  habits: HABITS, setHabits: () => {}, settings: { reminder: false, weeklySummary: false }, setSettings: () => {},
});
const useCover = () => useContext(CoverContext);

/** A recording, as the cover app shows it: an ordinary focus timer. The ring turns orange while it runs. */
export type FocusSession = { seconds: () => number; running: boolean };

const NOT_IN_TEST = "Not part of this test";

// Circular progress: radius 29 in a 64 px box, so its length is 2πr.
export const RING_SIZE = 64;
const RING_R = 29;
const RING_LEN = 2 * Math.PI * RING_R;

// The way into Nura from the cover app: tap the progress ring TAPS times within WINDOW_MS of the first tap.
// If the window runs out first, the count goes back to 0, so a few stray taps while using Bloom never open Nura.
// The practice (screens/practice-tap.tsx) uses the same numbers.
export const TAPS = 3;
export const WINDOW_MS = 3000;
// Holding the ring this long starts a hidden voice recording (the emergency way to record without opening Nura).
export const REC_HOLD_MS = 3000;

/** How the two gestures are described, the same in setup, Settings and the practices. */
export const WAY_IN = { title: "Press the progress bar", text: (cover: string) => `Press the progress bar in ${cover} 3 times` };
export const HIDDEN_REC = { title: "Hold the progress bar", text: (cover: string) => `Hold the progress bar in ${cover} for 3 seconds to record in secret` };

/** A short buzz on Android, the only sign (with the orange ring) that a hidden recording started. iPhones do not let websites vibrate. */
function buzz() {
  try { navigator.vibrate?.(60); } catch { /* not supported */ }
}

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 5 || hour >= 18 ? "Good evening" : hour < 12 ? "Good morning" : "Good afternoon";
};
/** "Wednesday, 16 December" */
const today = () => {
  const d = new Date();
  return `${d.toLocaleDateString("en-GB", { weekday: "long" })}, ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;
};
const habitsLeft = (left: number) => (left === 0 ? "All done for today" : `${left} ${left === 1 ? "habit" : "habits"} left · you got this`);

/** A Material Symbols icon. Sizes inline: the icon font's own 24 px rule beats Tailwind's text size classes. */
function Sym({ name, size = 24, color, fill }: { name: string; size?: number; color?: string; fill?: boolean }) {
  return (
    <span aria-hidden className="material-symbols-outlined flex items-center justify-center leading-none shrink-0"
      style={{ fontSize: size, width: size, height: size, color, fontVariationSettings: fill ? "'FILL' 1" : undefined }}>{name}</span>
  );
}

/** M3 circular progress indicator: a light track with the done part drawn over it, the count in the middle.
 *  Also the secret way in (taps) and the hidden recording (a hold, when `onHold` is given). Nothing on screen reacts to
 *  a wrong try, so it just looks like touching a ring. During a focus session (a recording) it turns orange.
 *  `children` is drawn over the ring: only the practices use it, for their tooltip and halo. */
function ProgressRing({ done, total, focus, onTap, onHold, children }: { done: number; total: number; focus: boolean; onTap: () => void; onHold?: () => void; children?: ReactNode }) {
  const hold = useRef({ timer: 0, fired: false });
  const down = () => {
    if (!onHold) return;
    window.clearTimeout(hold.current.timer);
    hold.current.fired = false;
    hold.current.timer = window.setTimeout(() => { hold.current.fired = true; onHold(); }, REC_HOLD_MS);
  };
  const cancel = () => window.clearTimeout(hold.current.timer);
  // Letting go after a hold also fires a click: that one is not a tap.
  const click = () => {
    if (hold.current.fired) { hold.current.fired = false; return; }
    onTap();
  };
  const color = focus ? "var(--c-cover-focus)" : "var(--c-primary)";
  return (
    // touch-action: manipulation stops a quick double tap from zooming the page on phones. No long-press menu either.
    <span data-ring onClick={click} onPointerDown={down} onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()} style={{ touchAction: "manipulation", WebkitTapHighlightColor: "transparent", WebkitTouchCallout: "none", width: RING_SIZE, height: RING_SIZE }}
      className="relative shrink-0 flex items-center justify-center select-none cursor-pointer" role="img" aria-label={`${done} of ${total} habits done`}>
      {children}
      <svg aria-hidden viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90">
        {/* The orange track is stronger, so it also shows at 0 done */}
        <circle cx="32" cy="32" r={RING_R} fill="none" strokeWidth="6"
          style={{ stroke: focus ? "color-mix(in srgb, var(--c-cover-focus) 45%, transparent)" : "var(--c-container-high)" }} />
        <circle cx="32" cy="32" r={RING_R} fill="none" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={RING_LEN} strokeDashoffset={RING_LEN * (1 - done / total)} style={{ stroke: color }}
          className="transition-[stroke-dashoffset,stroke] duration-300 ease-out motion-reduce:transition-none" />
      </svg>
      <span className="text-[16px] tabular-nums" style={{ color: "var(--c-on-surface)", fontWeight: 700 }}>{done}/{total}</span>
    </span>
  );
}

/** "Focus session · 00:42": the recording's timer, in the cover app's words. */
function FocusLine({ focus }: { focus: FocusSession }) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!focus.running) return;
    const t = window.setInterval(() => tick((n) => n + 1), 250);
    return () => window.clearInterval(t);
  }, [focus.running]);
  return (
    <span className="flex items-center gap-[4px] f-m text-[12px]" style={{ color: "var(--c-on-surface)" }}>
      <Sym name="timer" size={14} />
      {focus.running ? "Focus session" : "Focus paused"} · {fmtTime(focus.seconds())}
    </span>
  );
}

/** A habit's icon in a circle, in a light tint of its own colour (the brand green without one). */
function HabitBadge({ icon, color, size = 36 }: { icon: HabitIcon; color?: string; size?: number }) {
  return (
    <span className="flex items-center justify-center rounded-full shrink-0"
      style={{ width: size, height: size, background: color ? `color-mix(in srgb, ${color} 18%, transparent)` : "var(--c-highlight)" }}>
      <Sym name={icon} size={20} color={color ?? "var(--c-primary)"} fill />
    </span>
  );
}

/** One habit: its own card with a round check. Tapping anywhere on it ticks it. */
function HabitCard({ habit, onToggle }: { habit: Habit; onToggle: () => void }) {
  return (
    <button data-cover-card role="checkbox" aria-checked={habit.done} onClick={onToggle}
      // relative: drawn over the coloured block behind the greeting, which runs on under the first habit
      className="relative flex items-center gap-[12px] min-h-[58px] px-[12px] py-[8px] rounded-[16px] border w-full shrink-0 text-left">
      <HabitBadge icon={habit.icon} color={habit.color} />
      <span className="flex flex-1 flex-col min-w-0">
        <span className="f-s text-[15px]" style={{ color: "var(--c-on-surface)" }}>{habit.name}</span>
        <span className="f-r text-[12px]" style={{ color: "var(--c-on-surface-var)" }}>{habit.repeat}</span>
      </span>
      <span aria-hidden className="flex items-center justify-center size-[28px] rounded-full shrink-0"
        style={habit.done ? { background: "var(--c-primary)" } : { border: "2px solid var(--c-outline)" }}>
        {habit.done && <Sym name="check" size={18} color="var(--c-on-primary)" />}
      </span>
    </button>
  );
}

type CoverTab = "Home" | "Insights" | "Journal" | "Settings";
const COVER_TABS: [CoverTab, string][] = [["Home", "home"], ["Insights", "bar_chart"], ["Journal", "book"], ["Settings", "settings"]];

/** The cover app's own tabs, with no Hide: this is the cover app. A solid pill under the content. Home and Settings are
 *  built; `onTab` only gets the tabs that are not open already. Not a <nav>, so Nura's nav bar styles never reach it. */
export function CoverTabs({ active, onTab }: { active: CoverTab; onTab: (t: CoverTab) => void }) {
  return (
    <div className="shrink-0 px-[16px] pb-[12px] w-full max-w-[560px] mx-auto">
      <div role="tablist" data-cover-tabs className="flex rounded-full border p-[4px]">
        {COVER_TABS.map(([t, icon]) => {
          const on = t === active;
          return (
            <button key={t} role="tab" aria-selected={on} onClick={() => !on && onTab(t)}
              className="flex flex-1 flex-col items-center justify-center min-h-[50px] min-w-0 rounded-full pt-[4px] pb-[5px]"
              style={on ? { background: "var(--c-primary-container)", boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--c-primary) 35%, transparent)" } : undefined}>
              <Sym name={icon} color={on ? "var(--c-on-primary-container)" : "var(--c-on-surface)"} fill={on} />
              <span className="f-m text-[12px] whitespace-nowrap" style={{ color: on ? "var(--c-on-primary-container)" : "var(--c-on-surface)" }}>{t}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- New habit ---------- */

const REPEATS = ["Every day", "Weekdays", "Custom"] as const;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Mid tones, so they work in every colour scheme
const LOOKS: { icon: HabitIcon; color: string; label: string }[] = [
  { icon: "water_drop", color: "#4f7fae", label: "Drop, blue" },
  { icon: "eco", color: "#4a8a70", label: "Leaf, green" },
  { icon: "local_cafe", color: "#b07a35", label: "Cup, ochre" },
  { icon: "favorite", color: "#b5607a", label: "Heart, rose" },
  { icon: "bedtime", color: "#8069b0", label: "Moon, violet" },
  { icon: "music_note", color: "#66808a", label: "Music, grey" },
];

/** A picked choice has the soft brand tint (with a tick), the others an outline. */
const choice = (on: boolean) => ({
  background: on ? "var(--c-primary-container)" : "transparent",
  borderColor: on ? "var(--c-primary-container)" : "var(--c-outline)",
  color: on ? "var(--c-on-primary-container)" : "var(--c-on-surface-var)",
});

/** A Material 3 bottom sheet over the cover app, to add a habit. Tapping outside it, or Cancel, closes it. */
function NewHabit({ onClose, onSave }: { onClose: () => void; onSave: (h: Habit) => void }) {
  const [name, setName] = useState("");
  const [look, setLook] = useState(0);
  const [repeat, setRepeat] = useState<(typeof REPEATS)[number]>("Every day");
  const [days, setDays] = useState(["Mon", "Wed", "Fri"]);
  const ready = name.trim() !== "" && (repeat !== "Custom" || days.length > 0);
  const save = () => onSave({
    name: name.trim(), icon: LOOKS[look].icon, color: LOOKS[look].color, done: false,
    repeat: repeat !== "Custom" ? repeat : days.length === 7 ? "Every day" : DAYS.filter((d) => days.includes(d)).join(", "),
  });
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/40 cursor-default" />
      <div role="dialog" aria-modal aria-label="New habit" className="relative flex flex-col gap-[12px] px-[24px] pt-[12px] pb-[16px] rounded-t-[28px] max-h-full overflow-y-auto"
        style={{ background: "var(--c-bg)", animation: "sheet-up 220ms cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
        <span aria-hidden className="self-center h-[4px] w-[32px] rounded-full" style={{ background: "var(--c-outline)" }} />
        <p className="f-r text-[22px] mb-[8px]" style={{ color: "var(--c-on-surface)", fontWeight: 400 }}>New habit</p>
        <Field label="Habit name" value={name} onChange={setName} placeholder="Drink herbal tea" maxLength={40} />

        <p className="f-s text-[14px]" style={{ color: "var(--c-on-surface-var)" }}>Icon & colour</p>
        <div role="radiogroup" className="flex justify-between">
          {LOOKS.map((l, i) => (
            <button key={l.label} role="radio" aria-checked={i === look} aria-label={l.label} onClick={() => setLook(i)}
              className="rounded-full border-2" style={{ borderColor: i === look ? "var(--c-on-surface)" : "transparent" }}>
              <HabitBadge icon={l.icon} color={l.color} size={38} />
            </button>
          ))}
        </div>

        <p className="f-s text-[14px]" style={{ color: "var(--c-on-surface-var)" }}>Repeat</p>
        <div role="radiogroup" className="flex flex-wrap gap-[8px]">
          {REPEATS.map((r) => (
            <button key={r} role="radio" aria-checked={r === repeat} onClick={() => setRepeat(r)}
              className="h-[36px] flex items-center gap-[6px] rounded-[8px] border px-[14px] f-m text-[14px]" style={choice(r === repeat)}>
              {r === repeat && <Sym name="check" size={18} />}{r}
            </button>
          ))}
        </div>
        {repeat === "Custom" && (
          <div className="flex justify-between">
            {DAYS.map((d) => {
              const on = days.includes(d);
              return (
                <button key={d} role="checkbox" aria-checked={on} aria-label={d}
                  onClick={() => setDays((cur) => (on ? cur.filter((x) => x !== d) : [...cur, d]))}
                  className="size-[40px] flex items-center justify-center rounded-full border f-m text-[12px]" style={choice(on)}>{d}</button>
              );
            })}
          </div>
        )}

        <div className="mt-[4px] flex items-center justify-end gap-[12px]">
          <button onClick={onClose} className="min-h-[44px] px-[16px] f-m text-[14px]" style={{ color: "var(--c-on-surface-var)" }}>Cancel</button>
          <button data-t="btn-primary" disabled={!ready} onClick={save}
            className="min-h-[52px] px-[24px] rounded-full border-2 f-s text-[15px] bg-[#1a1a1a] border-[#1a1a1a] text-white disabled:opacity-40">Save habit</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Home ---------- */

/** Bloom, the habit tracker cover app. Shared with the two practices, which pass `ringOverlay` (their tooltip and
 *  halo) and handle the taps and holds themselves. `focus`: a recording is on, so the ring is orange and the card shows
 *  a "Focus session" timer. `onSettings` opens the cover app's own Settings (the practices leave it out, to stay on the
 *  practice). */
export function Bloom({ toast, onRingTap, onRingHold, ringOverlay, focus, onSettings }: {
  toast: (t: string) => void; onRingTap: () => void; onRingHold?: () => void; ringOverlay?: ReactNode;
  focus?: FocusSession | null; onSettings?: () => void;
}) {
  const { habits, setHabits } = useCover();
  const [adding, setAdding] = useState(false);
  const done = habits.filter((h) => h.done).length;
  const toggle = (i: number) => setHabits((hs) => hs.map((h, j) => (j === i ? { ...h, done: !h.done } : h)));
  const headerText = { color: "var(--c-on-primary-container)" };

  return (
    <>
      <main className="flex flex-1 flex-col gap-[8px] min-h-0 overflow-y-auto no-scrollbar px-[16px] pb-[12px] w-full max-w-[560px] mx-auto">
        <div className="relative pt-[12px] pb-[4px] shrink-0">
          {/* The coloured block: it ends halfway the first habit, and runs on above the screen for when the list is
              pulled down. */}
          <div aria-hidden className="absolute -left-[16px] -right-[16px] top-[-1000px] bottom-[-37px]" style={{ background: "var(--c-primary-container)" }} />
          <div className="relative flex items-center">
            <div className="flex-1 min-w-0">
              <p className="f-m text-[12px]" style={headerText}>{today()}</p>
              <h1 className="text-[27px] leading-[36px]" style={{ color: "var(--c-on-surface)", fontWeight: 400 }}>{greeting()}</h1>
            </div>
            {/* M3 icon button, filled in the action colour, for the main action without a label */}
            <button aria-label="New habit" onClick={() => setAdding(true)}
              className="size-[48px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform" style={{ background: "var(--c-action)" }}>
              <Sym name="add" color="var(--c-on-action)" />
            </button>
          </div>
          <p className="relative mt-[24px] f-s text-[12px]" style={{ ...headerText, textTransform: "uppercase", letterSpacing: "0.05em" }}>Today's habits</p>
        </div>
        {habits.map((h, i) => <HabitCard key={`${h.name}-${i}`} habit={h} onToggle={() => toggle(i)} />)}
      </main>

      {/* Always in view, however long the list gets: this card holds the way back into Nura. */}
      <div className="shrink-0 px-[16px] pt-[4px] pb-[12px] w-full max-w-[560px] mx-auto">
        <div data-cover-summary className="flex items-center gap-[16px] p-[16px] rounded-[24px] border">
          <ProgressRing done={done} total={habits.length} focus={!!focus?.running} onTap={onRingTap} onHold={onRingHold}>{ringOverlay}</ProgressRing>
          <div className="flex flex-col gap-[2px] min-w-0">
            <p className="f-s text-[16px] text-[#1a1a1a]">{done} of {habits.length} done today</p>
            {focus ? <FocusLine focus={focus} /> : <p className="f-r text-[13px] text-[#666]">{habitsLeft(habits.length - done)}</p>}
          </div>
        </div>
      </div>

      <CoverTabs active="Home" onTab={(t) => (t === "Settings" && onSettings ? onSettings() : toast(NOT_IN_TEST))} />
      {adding && <NewHabit onClose={() => setAdding(false)} onSave={(h) => { setHabits((hs) => [h, ...hs]); setAdding(false); toast("Habit saved"); }} />}
    </>
  );
}

/** What anyone sees when they open the app, and where quick exit leads.
 *  Tapping the ring 3 times opens Nura (`onUnlock`); holding it 3 s starts a hidden recording (`onRecord`), but only
 *  when the microphone is allowed (`canRecord`): without it nothing happens, no pop-up over the cover app and no buzz,
 *  because the buzz means "it's recording". */
export function CoverApp({ toast, onUnlock, onRecord, canRecord, focus, onSettings }: {
  toast: (t: string) => void; onUnlock: () => void; onRecord: () => void; canRecord: boolean; focus: FocusSession | null; onSettings: () => void;
}) {
  const taps = useRef({ count: 0, first: 0 });
  const tap = () => {
    const now = performance.now(), t = taps.current;
    if (t.count === 0 || now - t.first > WINDOW_MS) Object.assign(t, { count: 1, first: now });
    else t.count += 1;
    if (t.count >= TAPS) { t.count = 0; onUnlock(); }
  };
  // A hold also starts over the tap count, so the taps around it never add up to opening Nura by accident.
  const holdRing = () => {
    taps.current.count = 0;
    if (!canRecord) return;
    buzz();
    onRecord();
  };
  return <Bloom toast={toast} onRingTap={tap} onRingHold={holdRing} focus={focus} onSettings={onSettings} />;
}

/** The cover app's own Settings: ordinary options for a habit tracker. Anyone holding the phone can open this, so it
 *  never mentions Nura and never links to it. Back goes to the cover app. */
export function CoverSettingsScreen({ cover, toast, onHome }: { cover: string; toast: (t: string) => void; onHome: () => void }) {
  const { settings, setSettings, setHabits } = useCover();
  const { reminder, weeklySummary } = settings;
  return (
    <>
      <TopBar title="Settings" onBack={onHome} pill />
      <Body fade>
        <Label>Reminders</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol={reminder ? "notifications" : "notifications_off"} title="Daily reminder" sub={reminder ? "On, every day at 20:00" : "Off"}
            trail={<Switch on={reminder} onChange={(v) => setSettings({ ...settings, reminder: v })} />} />
          <ListItem symbol="bar_chart" title="Weekly summary" sub={weeklySummary ? "On, every Sunday" : "Off"}
            trail={<Switch on={weeklySummary} onChange={(v) => setSettings({ ...settings, weeklySummary: v })} />} />
        </div>
        <Label>Habits</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol="refresh" title="Start today again" sub="Unchecks all habits" trail={<span data-action-pill><Chip quiet>Reset</Chip></span>}
            onClick={() => { setHabits((hs) => hs.map((h) => ({ ...h, done: false }))); toast("All habits unchecked"); }} />
        </div>
        <Label>About</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol="info" title={cover} sub="Version 1.0.0" />
        </div>
      </Body>
      <CoverTabs active="Settings" onTab={(t) => (t === "Home" ? onHome() : toast(NOT_IN_TEST))} />
    </>
  );
}
