import { useState } from "react";
import { Body, Button, Card, Chevron, Chip, CloudDone, Label, Placeholder, Spacer, TextLine, TopBar } from "../ui";
import { entrySub } from "../data";
import type { Entry, FilterDesign } from "../data";
import { EntryRow } from "./home";
import { FilterBar, matches } from "./record-filter";
import type { RecordFilter } from "./record-filter";

/** Saved tab before anything is added (option B · Preview, which won the user test): the summary card and faint
 *  empty rows show where entries will go, so the tab explains itself. */
function CaseEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <>
      <TopBar title="What you've saved" />
      <Body>
        {/* The same card as on the full Saved screen. The cloud has no tick yet: nothing is saved. It gets the tick with
            the first entry. */}
        <div data-t="card-strong" data-summary className="border-[#1a1a1a] border-[1.5px] flex gap-[12px] items-center p-[14px] rounded-[16px] shrink-0">
          <CloudDone size={36} empty />
          <div className="flex flex-col gap-[2px]">
            <p className="f-s text-[15px]">0 entries</p>
            <p className="f-r text-[12px] text-[#1a1a1a]">What you add will be safely saved online, not on this phone.</p>
          </div>
        </div>
        {/* An explanation, not a section heading: plain body text */}
        <p className="f-r text-[13px] text-[#666]">Whenever you're ready, what you save will show up here, newest first.</p>
        {[1, 0.6, 0.3].map((o) => (
          // The outline of an entry row (square, title, date), so it reads as "entries go here".
          <div key={o} aria-hidden style={{ opacity: o }}
            className="border-[1.5px] border-dashed border-[#c7c7c7] rounded-[14px] h-[58px] shrink-0 flex items-center gap-[12px] px-[14px]">
            <span className="border-[1.5px] border-dashed border-[#c7c7c7] rounded-[6px] size-[20px] shrink-0" />
            <span className="flex flex-col gap-[6px]"><TextLine w={110} /><TextLine w={70} /></span>
          </div>
        ))}
        <Spacer />
        <Button onClick={onAdd}>Add the first entry</Button>
      </Body>
    </>
  );
}

export function Case({ entries, open, onAdd, design, filter, setFilter }: {
  entries: Entry[]; open: (id: number) => void; onAdd: () => void;
  design: FilterDesign; filter: RecordFilter; setFilter: (f: RecordFilter) => void;
}) {
  if (entries.length === 0) return <CaseEmpty onAdd={onAdd} />;
  // Grouped by incident in order of first appearance; entries without one ("Other entries") go last. A group has no name
  // on screen, only its place and date: "event" and "incident" both confused people in testing.
  const groups: [string | null, Entry[]][] = [];
  const shown = entries.filter((e) => matches(e, filter));
  shown.forEach((e) => {
    const g = groups.find(([n]) => n === e.incident);
    if (g) g[1].push(e); else groups.push([e.incident, [e]]);
  });
  groups.sort((a, b) => Number(a[0] === null) - Number(b[0] === null));
  const n = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;
  return (
    <>
      {/* "What you've saved", not "Your record": Record is also something you do, next to "Record your voice". */}
      <TopBar title="What you've saved" />
      <Body>
        {/* The same cloud as Home and Saved: the record is saved online, so deleting the app does not delete it. */}
        {/* Laid out like the card on Home: a title and two lines */}
        <div data-t="card-strong" data-summary className="border-[#1a1a1a] border-[1.5px] flex gap-[12px] items-center p-[14px] rounded-[16px] shrink-0">
          <CloudDone size={36} />
          <div className="flex flex-col gap-[2px]">
            <p className="f-s text-[15px]">{n}</p>
            <p className="f-r text-[12px] text-[#1a1a1a]">Safely saved online, not on this phone</p>
            <p className="f-r text-[12px] text-[#666]">Since 1 Oct</p>
          </div>
        </div>
        <FilterBar design={design} shown={shown.length} total={entries.length} f={filter} set={setFilter} />
        {groups.map(([name, list]) => (
          <div key={name ?? "none"} className="flex flex-col gap-[10px]">
            <div className="flex items-baseline justify-between">
              <p className="f-s text-[12px]">{name ?? "Other entries"}</p>
              <p className="f-r text-[11px] text-[#666]">{list.length} {list.length === 1 ? "entry" : "entries"}</p>
            </div>
            {/* data-group: each group is one card with its entries as rows inside (index.css) */}
            <div data-group className="flex flex-col gap-[10px]">
              {list.map((e) => <EntryRow key={e.id} e={e} lead onClick={() => open(e.id)} />)}
            </div>
          </div>
        ))}
      </Body>
    </>
  );
}

// One speed for the protection card opening, the same as the cards on Resources.
const EASE = "duration-300 ease-out motion-reduce:transition-none";

/**
 * "How this entry is protected" as a card that opens in place, like the cards on Resources: the chevron turns and the
 * three facts slide out inside the same card. It starts with a green shield.
 */
function ProtectionCard({ entry }: { entry: Entry }) {
  const [open, setOpen] = useState(false);
  // [label, value, icon]. The icon says what kind of fact it is at a glance.
  const facts: [string, string, string][] = [
    ["Recorded", `${entry.day}, ${entry.time}:07`, "schedule"],
    ["Time confirmed by", "a trusted timestamp", "verified"],
    ["Stored", "Encrypted, not changed since saving", "lock"],
  ];
  return (
    // data-open lets Material 3 show the open card as an elevated card (index.css). Elsewhere the dark border marks it.
    <div data-t="row" data-open={open || undefined}
      className={`border-[1.5px] flex flex-col rounded-[14px] w-full shrink-0 transition-[background-color,border-color,box-shadow] ${EASE} ${open ? "border-[#1a1a1a]" : "border-[#c7c7c7]"}`}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex gap-[12px] items-center min-h-[58px] px-[14px] py-[8px] w-full text-left cursor-pointer">
        <span data-symbol aria-hidden style={{ fontSize: 24 }} className="material-symbols-outlined flex items-center justify-center size-[24px] leading-none shrink-0 text-[#1a1a1a]">shield</span>
        <span className="flex flex-1 flex-col gap-[2px] min-w-0">
          <span className="f-s text-[14px] text-[#1a1a1a]">How this entry is protected</span>
          <span className="f-r text-[12px] text-[#666]">Time, encryption, not changed since saving</span>
        </span>
        <span className={`flex transition-transform ${EASE} ${open ? "-rotate-90" : "rotate-90"}`}><Chevron /></span>
      </button>
      <div className={`grid transition-[grid-template-rows] ${EASE} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          {/* The same two columns as the top row: each fact's icon in the shield's 24 px column, its text lined up with the
              title (24 px + 12 px gap). A thin divider above each fact starts at the text, like an M3 inset divider. */}
          <dl className={`flex flex-col gap-[12px] px-[14px] pt-[4px] pb-[16px] transition-opacity ${EASE} ${open ? "opacity-100" : "opacity-0"}`}>
            {facts.map(([t, s, icon]) => (
              <div key={t} className="flex flex-col gap-[12px]">
                {/* A divider above every fact, the first too, so the facts sit apart from the card's title */}
                <div aria-hidden className="ml-[36px] border-t border-[color:var(--c-outline-var,#e5e5e5)]" />
                <div className="flex items-center gap-[12px]">
                <span aria-hidden className="flex items-center justify-center size-[24px] shrink-0">
                  <span data-symbol style={{ fontSize: 20 }} className="material-symbols-outlined flex items-center justify-center size-[20px] leading-none text-[#1a1a1a]">{icon}</span>
                </span>
                <div className="flex flex-col gap-[2px] min-w-0">
                  <dt className="f-s text-[13px] text-[#1a1a1a]">{t}</dt>
                  <dd className="f-r text-[12px] text-[#666]">{s}</dd>
                </div>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export function EntryDetail({ entry, onBack }: { entry: Entry; onBack: () => void }) {
  return (
    <>
      {/* The Back pill, like the other screens below a tab: more contrast than a bare arrow */}
      <TopBar title="What you've saved" onBack={onBack} pill />
      <Body>
        <div className="flex gap-[8px] items-center flex-wrap">
          <Chip>Saved</Chip>
          <p className="f-r text-[12px] text-[#666]">{entry.incident ? `${entry.incident} · ` : ""}{entrySub(entry)}</p>
        </div>
        {entry.kind === "Voice note" && (
          <>
            <div data-t="card" className="border-[#1a1a1a] border-[1.5px] flex items-center gap-[12px] p-[12px] rounded-[16px] shrink-0">
              {/* Play: an outlined action like Pause, blue outline and blue icon (index.css) */}
              <button data-play-btn aria-label="Play" className="border-[#1a1a1a] border-[1.5px] rounded-full size-[36px] flex items-center justify-center shrink-0">
                <span aria-hidden className="material-symbols-outlined leading-none" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              </button>
              <div className="bg-[#ebebeb] h-[5px] rounded-full flex-1" />
              <span className="f-r text-[11px] text-[#666]">3:12</span>
            </div>
            <Card>
              <Label>What was said</Label>
              <TextLine w={290} /><TextLine w={290} /><TextLine w={150} />
              <p className="f-r text-[12px] text-[#666]">Written automatically, so it may not be perfect.</p>
            </Card>
          </>
        )}
        {entry.kind === "Photo, 2 items" && <Placeholder className="h-[140px] w-full">Photo · 2 items</Placeholder>}
        {entry.kind === "Written note" && (
          <Card><Label>Your note</Label><TextLine w={290} /><TextLine w={260} /><TextLine w={180} /></Card>
        )}
        <ProtectionCard entry={entry} />
      </Body>
    </>
  );
}
