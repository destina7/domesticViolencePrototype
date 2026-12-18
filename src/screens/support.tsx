import { useLayoutEffect, useRef, useState } from "react";
import { Body, Chevron, Chip, DangerCard, Label, ListItem, Switch, TextLine, TopBar } from "../ui";
import { HIDDEN_REC, WAY_IN } from "./cover";
import { BLOCKED_TEXT } from "../data";
import type { PermKind, Perms } from "../data";

const SOON = "Not part of this test";

type Place = { t: string; s: string; c: string; kind: string; icon: string };

// `kind` is the heading the place sits under, in this order. `icon` (Material Symbols) shows what kind of help it is.
const PLACES: Place[] = [
  { t: "Veilig Thuis", s: "Advice and reporting", c: "Call", kind: "Mental help", icon: "call" },
  { t: "NEST / Lumens", s: "Support in Eindhoven", c: "Open", kind: "Mental help", icon: "groups" },
  { t: "Police", s: "Reporting abuse", c: "Open", kind: "Legal help", icon: "local_police" },
  { t: "Your rights", s: "Plain-language guide", c: "Read", kind: "Legal help", icon: "menu_book" },
];

type Box = { top: number; left: number; width: number; height: number };
const boxOf = (el: HTMLElement): Box => ({ top: el.offsetTop, left: el.offsetLeft, width: el.offsetWidth, height: el.offsetHeight });
const sameBox = (a: Box, b: Box) => a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;

// One speed for everything that moves when a card opens or closes, so it all lands together.
const EASE = "duration-300 ease-out motion-reduce:transition-none";

/**
 * A place's card: tapping it opens it. The chevron points down when closed and up when open.
 * Opening animates in two ways:
 * - The body grows from 0 to its full height (grid rows 0fr → 1fr), so the cards below slide down instead of jumping.
 * - The Call / Open / Read pill becomes the big button: it is one element that moves and resizes between two invisible
 *   spots, the pill's spot in the top row and the button's spot at the bottom of the body.
 */
function ExpandRow({ place, open, onToggle, onAction }: { place: Place; open: boolean; onToggle: () => void; onAction: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const pillSpot = useRef<HTMLSpanElement>(null);
  const buttonSpot = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<{ pill: Box; button: Box } | null>(null);

  // Measure both spots, and again whenever the card, its top row or a spot changes size (phone width, fonts loading,
  // Roboto loading late: a new font resizes the pill without resizing the card).
  useLayoutEffect(() => {
    const measure = () => {
      if (!pillSpot.current || !buttonSpot.current) return;
      const next = { pill: boxOf(pillSpot.current), button: boxOf(buttonSpot.current) };
      setSpots((prev) => (prev && sameBox(prev.pill, next.pill) && sameBox(prev.button, next.button) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    [card.current, card.current?.firstElementChild, pillSpot.current, buttonSpot.current].forEach((el) => el && ro.observe(el));
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const box = spots ? (open ? spots.button : spots.pill) : null;
  return (
    // data-open lets Material 3 show the open card as an elevated card (index.css). Elsewhere the dark border marks it.
    <div ref={card} data-t="row" data-open={open || undefined}
      className={`relative border-[1.5px] flex flex-col rounded-[14px] w-full shrink-0 transition-[background-color,border-color,box-shadow] ${EASE} ${open ? "border-[#1a1a1a]" : "border-[#c7c7c7]"}`}>
      <button aria-expanded={open} onClick={onToggle}
        className="flex gap-[12px] items-center min-h-[58px] px-[14px] py-[8px] w-full text-left cursor-pointer">
        {/* An icon for the kind of help, in the brand green like the entry icons on Record (index.css). In both versions,
            so having icons or not doesn't decide the A/B test. */}
        <span data-symbol aria-hidden style={{ fontSize: 24 }} className="material-symbols-outlined flex items-center justify-center size-[24px] leading-none shrink-0 text-[#1a1a1a]">{place.icon}</span>
        <span className="flex flex-1 flex-col gap-[2px] min-w-0">
          <span className="f-s text-[14px] text-[#1a1a1a]">{place.t}</span>
          <span className="f-r text-[12px] text-[#666]">{place.s}</span>
        </span>
        {/* Invisible: keeps the pill's room in the row and tells the moving button where the pill sits. */}
        <span ref={pillSpot} aria-hidden className="invisible flex shrink-0"><Chip quiet>{place.c}</Chip></span>
        <span className={`flex transition-transform ${EASE} ${open ? "-rotate-90" : "rotate-90"}`}><Chevron /></span>
      </button>

      <div className={`grid transition-[grid-template-rows] ${EASE} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          {/* Placeholder lines for the explanation, the same as on the setup screen. Real text comes later. */}
          <div className={`flex flex-col gap-[8px] px-[14px] pb-[14px] transition-opacity ${EASE} ${open ? "opacity-100" : "opacity-0"}`}>
            <TextLine w={260} /><TextLine w={230} /><TextLine w={150} />
            <div className="h-[4px]" />
            <div ref={buttonSpot} className="h-[52px] w-full" />
          </div>
        </div>
      </div>

      {/* The pill that becomes the button. Closed it is a quiet chip (tapping it opens the card); open it is the outline button. */}
      <button type="button" onClick={open ? onAction : onToggle} tabIndex={open ? 0 : -1} aria-hidden={!open || undefined}
        data-t={open ? "btn-outline" : "chip-quiet"} data-place-action
        style={box ? { top: box.top, left: box.left, width: box.width, height: box.height } : { visibility: "hidden" }}
        className={`absolute flex items-center justify-center whitespace-nowrap overflow-hidden transition-all ${EASE} ${open
          ? "border-2 rounded-[16px] border-[#1a1a1a] text-[#1a1a1a] f-s text-[15px] hover:bg-[#f5f5f5]"
          : "border-[1.5px] rounded-[12px] border-[#c7c7c7] text-[#666] f-m text-[12px]"}`}>
        {place.c}
      </button>
    </div>
  );
}

/**
 * The places that can help, under a heading per kind of help (like Settings), each a card that opens to say more
 * about that place. User testing asked for both: the headings of option B and the opening cards of option C.
 */
export function Resources({ toast }: { toast: (t: string) => void }) {
  const kinds = [...new Set(PLACES.map((p) => p.kind))];
  // Only one card is open at a time: opening another closes the one that was open. Tapping the open one closes it.
  const [openPlace, setOpenPlace] = useState<string | null>(null);
  return (
    <>
      <TopBar title="Resources" />
      <Body fade>
        <DangerCard onCall={() => toast("Prototype: no call is made")} />
        {kinds.map((k) => (
          <div key={k} className="contents">
            <Label>{k}</Label>
            {/* data-group: one card per kind of help, the places as rows that open inside it (index.css) */}
            <div data-group className="flex flex-col gap-[12px]">
              {PLACES.filter((p) => p.kind === k).map((p) => (
                <ExpandRow key={p.t} place={p} open={openPlace === p.t}
                  onToggle={() => setOpenPlace(openPlace === p.t ? null : p.t)} onAction={() => toast(SOON)} />
              ))}
            </div>
          </div>
        ))}
      </Body>
    </>
  );
}

/** `off` says what will not work without it. */
const PERM_ROWS: Record<PermKind, { title: string; icon: string; offIcon: string; on: string; off: string }> = {
  mic: { title: "Microphone", icon: "mic", offIcon: "mic_off", on: "On, for voice notes and hidden recording", off: "Off, voice notes and hidden recording won't work" },
  camera: { title: "Camera", icon: "photo_camera", offIcon: "no_photography", on: "On, for photos and videos", off: "Off, photos and videos won't work" },
};

/** `onPracticeTap` and `onPracticeHold` replay the guided practices for the way in and the hidden recording (the same ones as in setup).
 *  The microphone and camera switches always show what the phone allows; `onPerm` turns one on (asks, or the phone's
 *  settings) or off (the phone's settings: an app can't take back its own permission). */
export function Settings({ cover, toast, onPracticeTap, onPracticeHold, perms, onPerm }: {
  cover: string; toast: (t: string) => void; onPracticeTap: () => void; onPracticeHold: () => void;
  perms: Perms; onPerm: (k: PermKind, on: boolean) => void;
}) {
  const [lock, setLock] = useState(true);
  const [notif, setNotif] = useState(false);
  const [backup, setBackup] = useState(false);
  const go = () => toast(SOON);
  // A green icon at the start of each setting, and a blue "Try" pill on the practice rows (they start an activity, like
  // Call / Open / Read on Resources). In both versions, so having icons or not doesn't decide the A/B test.
  const practice = <span data-action-pill><Chip quiet>Try</Chip></span>;
  return (
    <>
      <TopBar title="Settings" />
      <Body fade>
        {/* data-group: each section is one card with its settings as rows inside, like an inset grouped list (index.css) */}
        <Label>How Nura stays hidden</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol="visibility_off" title="Hidden behind" sub={cover} trail={<Chevron />} onClick={go} />
        </div>
        <Label>Quick exit</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol="lock" title="Lock when I leave" trail={<Switch on={lock} onChange={setLock} />} />
          <ListItem symbol={notif ? "notifications" : "notifications_off"} title="Notifications" sub={notif ? "On, no content shown" : "Off, nothing shows"} trail={<Switch on={notif} onChange={setNotif} />} />
        </div>
        <Label>Microphone and camera</Label>
        <div data-group className="flex flex-col gap-[12px]">
          {(["mic", "camera"] as const).map((k) => {
            const r = PERM_ROWS[k], p = perms[k], on = p === "granted";
            return <ListItem key={k} symbol={on ? r.icon : r.offIcon} title={r.title} sub={on ? r.on : p === "blocked" ? BLOCKED_TEXT : r.off}
              trail={<Switch on={on} onChange={(v) => onPerm(k, v)} />} />;
          })}
        </div>
        {/* The same two gestures as setup's "Your private way in", each with its practice. */}
        <Label>Practice</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol="touch_app" title={WAY_IN.title} sub={WAY_IN.text(cover)} trail={practice} onClick={onPracticeTap} />
          <ListItem symbol="mic" title={HIDDEN_REC.title} sub={HIDDEN_REC.text(cover)} trail={practice} onClick={onPracticeHold} />
        </div>
        <Label>Backup</Label>
        <div data-group className="flex flex-col gap-[12px]">
          <ListItem symbol="mail" title="Safe email backup" sub="Optional" trail={<Switch on={backup} onChange={setBackup} />} />
        </div>
      </Body>
    </>
  );
}
