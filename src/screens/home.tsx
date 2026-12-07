import { Body, Button, Chip, CloudDone, Dock, Label, ListItem, TopBar } from "../ui";
import { KIND_ICON, entrySub } from "../data";
import type { Entry } from "../data";

export type Capture = "note" | "voice" | "camera";

/** The three ways to add to the record. Shared by Home and the empty Case screen (option C), so they always match. */
export function CaptureButtons({ start }: { start: (c: Capture) => void }) {
  return (
    <>
      <Label>Add to your record</Label>
      <Button size="mid" symbol={KIND_ICON["Voice note"]} onClick={() => start("voice")}>Record your voice</Button>
      <Button size="mid" symbol={KIND_ICON["Photo, 2 items"]} onClick={() => start("camera")}>Take a photo or video</Button>
      <Button size="mid" symbol={KIND_ICON["Written note"]} onClick={() => start("note")}>Write it in your own words</Button>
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
      <TopBar title="Home" />
      <Body fade>
        <div data-t="card-strong" className="border-[#1a1a1a] border-[1.5px] flex gap-[12px] items-center p-[14px] rounded-[16px] shrink-0">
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
