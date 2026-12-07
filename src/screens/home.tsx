import { Body, Button, Chip, CloudDone, Dock, Label, ListItem, useRule } from "../ui";
import { KIND_ICON, entrySub } from "../data";
import type { Entry } from "../data";

export type Capture = "note" | "voice" | "camera";

/** The three ways to add to the record, in the order and wording from testing. */
const CAPTURES: { c: Capture; kind: keyof typeof KIND_ICON; label: string }[] = [
  { c: "voice", kind: "Voice note", label: "Record your voice" },
  { c: "camera", kind: "Photo, 2 items", label: "Take a photo or video" },
  { c: "note", kind: "Written note", label: "Write it in your own words" },
];

/**
 * The capture buttons on Home, per 60-30-10 version (hidden menu). Colour: all three filled. Hierarchy: only the first
 * filled. The colours of the outlined ones live in index.css ([data-capture]); this only sets the layout.
 */
export function CaptureButtons({ start }: { start: (c: Capture) => void }) {
  const rule = useRule();
  return (
    <>
      <Label>Add to your record</Label>
      {CAPTURES.map(({ c, kind, label }, i) => {
        // Hierarchy: only the first (Record your voice) is filled; the other two are off-white with an action-coloured outline.
        const filled = rule === "colour" || i === 0;
        return filled
          ? <Button key={c} size="mid" symbol={KIND_ICON[kind]} onClick={() => start(c)}>{label}</Button>
          : (
            <button key={c} data-capture onClick={() => start(c)}
              className="border-2 border-[#1a1a1a] flex items-center justify-start gap-[10px] min-h-[54px] px-[16px] py-[6px] rounded-[16px] w-full shrink-0 f-s text-[15px] text-[#1a1a1a] active:scale-[0.99]">
              <span data-capture-icon aria-hidden className="material-symbols-outlined flex items-center justify-center size-[22px] shrink-0 leading-none" style={{ fontSize: 22 }}>{KIND_ICON[kind]}</span>
              {label}
            </button>
          );
      })}
    </>
  );
}

/** One saved entry. With `lead`, the row starts with the same icon as the button that made this kind of entry. */
export function EntryRow({ e, sub, lead, onClick }: { e: Entry; sub?: string; lead?: boolean; onClick: () => void }) {
  return <ListItem symbol={lead ? KIND_ICON[e.kind] : undefined} title={e.kind} sub={sub ?? entrySub(e)} trail={<Chip>Saved</Chip>} onClick={onClick} />;
}

function Empty() {
  return <p className="f-r text-[13px] text-[#666] py-[8px]">Nothing yet.</p>;
}

/** Status first, capture buttons in the lower half where the thumb reaches. */
export function Home({ entries, open, start }: { entries: Entry[]; open: (id: number) => void; start: (c: Capture) => void }) {
  const last = entries[0];
  return (
    <>
      {/* No visible title: the nav bar already shows Home, and the card is a stronger start. Kept for screen readers. */}
      <h1 className="sr-only">Home</h1>
      <div aria-hidden className="h-[8px] shrink-0" />
      <Body fade>
        <div data-t="card-strong" data-summary className="border-[#1a1a1a] border-[1.5px] flex gap-[12px] items-center p-[14px] rounded-[16px] shrink-0">
          {/* A cloud, not a plain check: the entries are saved online, so deleting the app does not delete them. */}
          <CloudDone size={36} />
          <div className="flex flex-col gap-[2px]">
            <p className="f-s text-[15px]">All safe and saved</p>
            <p className="f-r text-[12px] text-[#1a1a1a]">Safely saved online, not on this phone</p>
            <p className="f-r text-[12px] text-[#666]">{entries.length} entries{last ? ` · last one ${last.day === "Today" || last.day === "Yesterday" ? last.day.toLowerCase() : last.day} ${last.time}` : ""}</p>
          </div>
        </div>
        <Label>Recent</Label>
        {entries.length === 0 && <Empty />}
        {entries.slice(0, 2).map((e) => <EntryRow key={e.id} e={e} lead onClick={() => open(e.id)} />)}
      </Body>
      {/* The capture buttons are the main reason to open the app, so they stay put above the nav bar. Only the content above scrolls. */}
      <Dock>
        <CaptureButtons start={start} />
      </Dock>
    </>
  );
}
