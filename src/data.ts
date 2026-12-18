export type Kind = "Voice note" | "Photo, 2 items" | "Written note";

// Material Symbols icon per kind of entry. Used by the "Add an entry" buttons and by the entry rows, so they match.
export const KIND_ICON: Record<Kind, string> = { "Voice note": "mic", "Photo, 2 items": "photo_camera", "Written note": "edit_note" };

export type Entry = {
  id: number;
  kind: Kind;
  day: string;
  date: string; // the same day as YYYY-MM-DD, for the date filter
  time: string;
  extra?: string;
  incident: string | null;
};

export type Incident = { name: string; chip: string; date: string };

// The prototype's fixed "today", so "Yesterday" and "Last 7 days" always fit the sample entries.
export const TODAY = "2026-10-12";

export const INCIDENTS: Incident[] = [
  { name: "Kitchen · Tue 6 Oct", chip: "Kitchen · 6 Oct", date: "2026-10-06" },
  { name: "Hallway · Mon 28 Sep", chip: "Hallway · 28 Sep", date: "2026-09-28" },
];

// Newest first. Kept consistent so Home and Saved tell the same story.
// `incident` is the group an entry sits in. Never call it an "incident" or "event" on screen: both confused people in
// testing. A group has no name, only its place and date ("Kitchen · Tue 6 Oct").
export const SEED: Entry[] = [
  { id: 4, kind: "Voice note", day: "Yesterday", date: "2026-10-11", time: "22:40", extra: "3 min", incident: INCIDENTS[0].name },
  { id: 3, kind: "Written note", day: "Sat 10 Oct", date: "2026-10-10", time: "19:12", incident: INCIDENTS[0].name },
  { id: 2, kind: "Photo, 2 items", day: "Sat 10 Oct", date: "2026-10-10", time: "19:05", incident: INCIDENTS[1].name },
  { id: 1, kind: "Written note", day: "Thu 1 Oct", date: "2026-10-01", time: "20:03", incident: null },
];

export const COVERS = [
  { name: "Bloom", sub: "Habit tracker" },
  { name: "Journal", sub: "Notes" },
  { name: "Coffee Tracker", sub: "Daily log" },
  { name: "Fitness", sub: "Workouts" },
];

/** A habit in the cover app. `color` is only set for habits added in the app; without one it takes the brand green. */
export type HabitIcon = "light_mode" | "water_drop" | "directions_run" | "book" | "edit" | "favorite" | "eco" | "local_cafe" | "bedtime" | "music_note";
export type Habit = { name: string; repeat: string; icon: HabitIcon; color?: string; done: boolean };

export const HABITS: Habit[] = [
  { name: "Morning meditation", repeat: "Every day", icon: "light_mode", done: true },
  { name: "Drink 8 glasses of water", repeat: "Every day", icon: "water_drop", done: true },
  { name: "30 min walk", repeat: "Every day", icon: "directions_run", done: true },
  { name: "Read 20 pages", repeat: "Every day", icon: "book", done: true },
  { name: "Evening journal", repeat: "Every day", icon: "edit", done: false },
  { name: "Stretch routine", repeat: "Mon, Wed, Fri", icon: "favorite", done: false },
];

/** The cover app's own settings (its Settings tab). */
export type CoverSettings = { reminder: boolean; weeklySummary: boolean };
export const COVER_SETTINGS: CoverSettings = { reminder: false, weeklySummary: false };

/**
 * What the phone allows Nura, for the microphone and the camera (simulated: nothing is really asked).
 *  ask      not allowed yet, the phone can still show its pop-up
 *  granted  allowed
 *  blocked  refused, and the phone will not ask again: only its settings can change it
 */
export type Perm = "ask" | "granted" | "blocked";
export type PermKind = "mic" | "camera";
export type Perms = Record<PermKind, Perm>;
export const NO_PERMS: Perms = { mic: "ask", camera: "ask" };
/** What to do about a blocked permission, in words (the app's text on a phone). */
export const BLOCKED_TEXT = "Turned off. Allow it in your phone's settings.";

export type Sim = "off" | "mic" | "camera" | "upload" | "password";
// Colour schemes: none = no colour, the greyscale look the prototype was first tested in. recommended (A) = the palette
// from the trauma-informed colour research. experimental (B) = dark, after the iPhone Calculator: dark greys, light grey,
// bright orange actions, so the orange recording dot on iPhone stands out less. chayn, bloom, veiligthuis, refuge (C to F)
// = the colours of those services' websites, back to compare against (index.css, Colours).
export const SCHEME_DESIGNS = ["none", "recommended", "experimental", "chayn", "bloom", "veiligthuis", "refuge"] as const;
export type SchemeDesign = (typeof SCHEME_DESIGNS)[number];
// The filter on Saved. buttons (A) = Date and Place, each opens its own choices. card (B) = one Filter button under
// the summary card that opens both. row (C) = the groups (place and date) as a row of chips with a calendar button for the date.
export const FILTER_DESIGNS = ["buttons", "card", "row"] as const;
export type FilterDesign = (typeof FILTER_DESIGNS)[number];
export type Options = { sim: Sim; scheme: SchemeDesign; filter: FilterDesign };

export const DEFAULT_OPTIONS: Options = { sim: "off", scheme: "recommended", filter: "row" };

export type Draft = { kind: Kind; seconds: number; incident: string | null };

/** "Added Sat 10 Oct, 19:12". "Added", because the date above a group is when it happened, not when it was saved. */
export const entrySub = (e: Entry) => {
  const day = e.day === "Today" || e.day === "Yesterday" ? e.day.toLowerCase() : e.day;
  return `Added ${day}, ${e.time}${e.extra ? ` · ${e.extra}` : ""}`;
};
