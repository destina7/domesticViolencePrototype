import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { INCIDENTS, TODAY } from "../data";
import type { Entry, FilterDesign } from "../data";

/** event: null = every group, "none" = entries without a group, otherwise the group's name (its place and date).
 *  On screen it is a "place": the words "event" and "incident" confused people in testing. from/to: for "choose" only. */
export type RecordFilter = { date: "any" | "7" | "30" | "choose"; from: string; to: string; event: string | null };
export const NO_FILTER: RecordFilter = { date: "any", from: "", to: "", event: null };

const DATES: [RecordFilter["date"], string][] = [["any", "Any date"], ["7", "Last 7 days"], ["30", "Last 30 days"], ["choose", "Choose dates"]];
const EVENTS: [string | null, string][] = [[null, "All"], ...INCIDENTS.map((i): [string, string] => [i.name, i.chip]), ["none", "Other entries"]];

const daysAgo = (n: number) => {
  const d = new Date(`${TODAY}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};
const dateOn = (f: RecordFilter) => f.date === "7" || f.date === "30" || (f.date === "choose" && !!(f.from || f.to));
export const isFiltered = (f: RecordFilter) => dateOn(f) || f.event !== null;

/** A date matches when the entry was saved then OR its event happened then: people may remember either one. */
export function matches(e: Entry, f: RecordFilter) {
  if (f.event !== null && (f.event === "none" ? e.incident !== null : e.incident !== f.event)) return false;
  if (!dateOn(f)) return true;
  const from = f.date === "choose" ? f.from : daysAgo(Number(f.date));
  const to = f.date === "choose" ? f.to : TODAY;
  const happened = INCIDENTS.find((i) => i.name === e.incident)?.date;
  return [e.date, happened].some((d) => d !== undefined && (!from || d >= from) && (!to || d <= to));
}

const Icon = ({ name, size = 18 }: { name: string; size?: number }) => (
  <span data-symbol aria-hidden style={{ fontSize: size, width: size, height: size }} className="material-symbols-outlined flex items-center justify-center leading-none shrink-0">{name}</span>
);

/** A Material 3 filter chip: an outline when off, the soft brand tint when on. */
function FilterChip({ on, children, ...rest }: { on: boolean; children: ReactNode; onClick: (e: MouseEvent<HTMLButtonElement>) => void; "aria-expanded"?: boolean; "aria-pressed"?: boolean; "aria-label"?: string }) {
  return (
    <button data-filter-chip data-on={on || undefined} {...rest}
      className={`border-[1.5px] rounded-[8px] min-h-[40px] px-[12px] flex items-center gap-[6px] f-m text-[13px] whitespace-nowrap shrink-0 transition-colors ${on ? "bg-[#ebebeb] border-[#1a1a1a]" : "border-[#c7c7c7]"}`}>
      {children}
    </button>
  );
}

type Props = { f: RecordFilter; set: (f: RecordFilter) => void };

function DateChoices({ f, set, after }: Props & { after?: () => void }) {
  const input = "border-[1.5px] border-[#c7c7c7] rounded-[8px] min-h-[44px] px-[8px] f-r text-[13px] w-full min-w-0 bg-transparent";
  return (
    <div className="flex flex-col gap-[10px]">
      <div role="group" aria-label="Date" className="flex flex-wrap gap-[8px]">
        {DATES.map(([v, l]) => (
          <FilterChip key={v} on={f.date === v} aria-pressed={f.date === v} onClick={() => { set({ ...f, date: v }); if (v !== "choose") after?.(); }}>{l}</FilterChip>
        ))}
      </div>
      {f.date === "choose" && (
        <div className="grid grid-cols-2 gap-[8px]">
          {/* min/max keep From before To, so the range can never be the wrong way round */}
          <label className="flex flex-col gap-[4px] f-r text-[12px] text-[#666] min-w-0">From
            <input data-filter-date type="date" value={f.from} max={f.to || TODAY} onChange={(e) => set({ ...f, from: e.target.value })} className={input} />
          </label>
          <label className="flex flex-col gap-[4px] f-r text-[12px] text-[#666] min-w-0">To
            <input data-filter-date type="date" value={f.to} min={f.from} max={TODAY} onChange={(e) => set({ ...f, to: e.target.value })} className={input} />
          </label>
        </div>
      )}
    </div>
  );
}

function EventChoices({ f, set, after }: Props & { after?: () => void }) {
  return (
    <div role="group" aria-label="Place" className="flex flex-wrap gap-[8px]">
      {EVENTS.map(([v, l]) => (
        <FilterChip key={l} on={f.event === v} aria-pressed={f.event === v} onClick={() => { set({ ...f, event: v }); after?.(); }}>{l}</FilterChip>
      ))}
    </div>
  );
}

/** Opens in place and pushes the list down, so it never lies on top of an entry, the nav bar or Hide. */
const Panel = ({ children }: { children: ReactNode }) => (
  <div data-filter-panel className="border-[1.5px] border-[#c7c7c7] rounded-[12px] p-[14px] flex flex-col gap-[14px] shrink-0">{children}</div>
);

const dateLabel = (f: RecordFilter) => (!dateOn(f) ? "Date" : f.date === "choose" ? "Chosen dates" : DATES.find(([v]) => v === f.date)![1]);
const eventLabel = (f: RecordFilter) => (f.event === null ? "Place" : EVENTS.find(([v]) => v === f.event)![1]);

/** A · Two buttons, Date and Place. Each opens its own choices under it and closes again after a pick. */
function TwoButtons(p: Props) {
  const [open, setOpen] = useState<"date" | "event" | null>(null);
  const chip = (k: "date" | "event", label: string, on: boolean) => (
    <FilterChip on={on} aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
      {label}<Icon name={open === k ? "expand_less" : "expand_more"} />
    </FilterChip>
  );
  return (
    <>
      <div className="flex gap-[8px] shrink-0">
        {chip("date", dateLabel(p.f), dateOn(p.f))}
        {chip("event", eventLabel(p.f), p.f.event !== null)}
      </div>
      {open && <Panel>{open === "date" ? <DateChoices {...p} after={() => setOpen(null)} /> : <EventChoices {...p} after={() => setOpen(null)} />}</Panel>}
    </>
  );
}

/** B · One Filter button between the summary card and the entries; it opens a card with both filters under it. */
function OneButton(p: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex shrink-0">
        <FilterChip on={open || isFiltered(p.f)} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? "close" : "filter_list"} />{open ? "Close" : "Filter"}</FilterChip>
      </div>
      {open && (
        <Panel>
          <div className="flex flex-col gap-[8px]"><p className="f-s text-[13px]">Date</p><DateChoices {...p} /></div>
          <div className="flex flex-col gap-[8px]"><p className="f-s text-[13px]">Place</p><EventChoices {...p} /></div>
        </Panel>
      )}
    </>
  );
}

/** C · The groups themselves (place and date) as a row that scrolls sideways, one tap each, with a calendar button in front for the date. */
function EventRow(p: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex gap-[8px] shrink-0 -mr-[16px]">
        <FilterChip on={dateOn(p.f)} aria-expanded={open} aria-label={`Date: ${dateOn(p.f) ? dateLabel(p.f) : "any"}`} onClick={() => setOpen(!open)}><Icon name="calendar_month" size={20} /></FilterChip>
        <div role="group" aria-label="Place" className="flex gap-[8px] overflow-x-auto no-scrollbar pr-[16px]">
          {EVENTS.map(([v, l]) => (
            <FilterChip key={l} on={p.f.event === v} aria-pressed={p.f.event === v} onClick={(e) => { p.set({ ...p.f, event: v }); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" }); }}>{l}</FilterChip>
          ))}
        </div>
      </div>
      {open && <Panel><DateChoices {...p} after={() => setOpen(false)} /></Panel>}
    </>
  );
}

/** The filter under the summary card, plus one line that says the rest is hidden, not gone. */
export function FilterBar({ design, shown, total, f, set }: Props & { design: FilterDesign; shown: number; total: number }) {
  return (
    <>
      {design === "buttons" && <TwoButtons f={f} set={set} />}
      {design === "card" && <OneButton f={f} set={set} />}
      {design === "row" && <EventRow f={f} set={set} />}
      {isFiltered(f) && (
        <div className="flex items-center justify-between gap-[12px] shrink-0">
          <p role="status" className="f-r text-[13px] text-[#666]">{shown === 0 ? `Nothing matches. All ${total} entries are still saved.` : `Showing ${shown} of ${total} entries`}</p>
          <button data-filter-clear onClick={() => set(NO_FILTER)} className="f-s text-[13px] min-h-[40px] px-[4px] shrink-0 underline underline-offset-2">Show all</button>
        </div>
      )}
    </>
  );
}
