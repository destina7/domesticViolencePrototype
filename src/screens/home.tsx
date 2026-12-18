import { Body, Button, Chevron, Chip, CloudDone, Dock, Label, ListItem } from "../ui";
import { KIND_ICON, entrySub } from "../data";
import type { Entry } from "../data";

export type Capture = "note" | "voice" | "camera";

/** The three ways to add an entry, in the order and wording from testing. */
const CAPTURES: { c: Capture; kind: keyof typeof KIND_ICON; label: string }[] = [
  { c: "voice", kind: "Voice note", label: "Record your voice" },
  { c: "camera", kind: "Photo, 2 items", label: "Take a photo or video" },
  { c: "note", kind: "Written note", label: "Write it in your own words" },
];

/** The capture buttons on Home: all three filled, in the action blue. */
export function CaptureButtons({ start }: { start: (c: Capture) => void }) {
  return (
    <>
      {/* "Add an entry" explains the word right above the three kinds of entry, before people open the Saved tab. */}
      <Label>Add an entry</Label>
      {CAPTURES.map(({ c, kind, label }) => <Button key={c} size="mid" symbol={KIND_ICON[kind]} onClick={() => start(c)}>{label}</Button>)}
    </>
  );
}

/** One saved entry. With `lead`, the row starts with the same icon as the button that made this kind of entry. */
export function EntryRow({ e, sub, lead, onClick }: { e: Entry; sub?: string; lead?: boolean; onClick: () => void }) {
  // The arrow says the row opens the entry: in a group card or a list the row has no card of its own to look tappable.
  const trail = <span className="flex items-center gap-[10px]"><Chip>Saved</Chip><Chevron /></span>;
  return <ListItem symbol={lead ? KIND_ICON[e.kind] : undefined} title={e.kind} sub={sub ?? entrySub(e)} trail={trail} onClick={onClick} />;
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
        {/* data-group: one card with the entries as rows inside (index.css) */}
        <div data-group className="flex flex-col gap-[12px]">
          {entries.slice(0, 2).map((e) => <EntryRow key={e.id} e={e} lead onClick={() => open(e.id)} />)}
        </div>
      </Body>
      {/* The capture buttons are the main reason to open the app, so they stay put above the nav bar. Only the content above scrolls. */}
      <Dock>
        <CaptureButtons start={start} />
      </Dock>
    </>
  );
}
