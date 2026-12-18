import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { BottomNav, StatusBar, Toast, useToast } from "./ui";
import { COVER_SETTINGS, DEFAULT_OPTIONS, HABITS, FILTER_DESIGNS, NO_PERMS, SCHEME_DESIGNS, SEED } from "./data";
import type { CoverSettings, Draft, Entry, Habit, Kind, Options, PermKind, Perms } from "./data";
import { HiddenMenu } from "./proto";
import type { Jump } from "./proto";
import { CoverChoice, PermissionPopup, Permissions, SignIn, Welcome, WayIn } from "./screens/setup";
import { Home } from "./screens/home";
import { Camera, CameraDenied, MicDenied, Note, Saved, UploadFailed, Voice, recordedSeconds } from "./screens/capture";
import type { Recording } from "./screens/capture";
import { Case, EntryDetail } from "./screens/case";
import { NO_FILTER } from "./screens/record-filter";
import type { RecordFilter } from "./screens/record-filter";
import { Resources, Settings } from "./screens/support";
import { CoverApp, CoverContext, CoverSettingsScreen } from "./screens/cover";
import { TapPractice } from "./screens/practice-tap";
import { HoldPractice } from "./screens/practice-hold";

type Screen =
  | "warn" | "cover" | "way" | "perms" | "practiceTap" | "practiceHold" | "signin" | "coverApp" | "coverSettings"
  | "home" | "case" | "entry" | "resources" | "settings"
  | "note" | "voice" | "camera" | "saved" | "micDenied" | "cameraDenied" | "uploadFailed";
type Capture = "note" | "voice" | "camera";

// "Saved", not "Record": Record is also something you do, and sat on the same screen as "Record your voice".
const TABS = ["Home", "Saved", "Resources", "Settings"];
const TAB_SCREEN: Record<string, Screen> = { Home: "home", Saved: "case", Resources: "resources", Settings: "settings" };
const ACTIVE_TAB: Partial<Record<Screen, string>> = {
  home: "Home", note: "Home", voice: "Home", camera: "Home", saved: "Home", micDenied: "Home", cameraDenied: "Home", uploadFailed: "Home",
  case: "Saved", entry: "Saved", resources: "Resources", settings: "Settings",
};
const MAIN: Screen[] = ["home", "case", "entry", "resources", "settings"];
const CAPTURE_SCREENS: Screen[] = ["note", "voice", "camera", "saved", "micDenied", "cameraDenied", "uploadFailed"];
const KIND_SCREEN: Record<Kind, Capture> = { "Voice note": "voice", "Written note": "note", "Photo, 2 items": "camera" };
const STORAGE_KEY = "nura-prototype-options";

function loadOptions(): Options {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      // Only the colour scheme and the Saved filter are remembered. Choices for options that user testing settled (Resources,
      // Case empty, lock screen, the loading screen, demo hints, themes, design system) are ignored.
      const { scheme, filter } = JSON.parse(raw);
      return {
        ...DEFAULT_OPTIONS,
        scheme: (SCHEME_DESIGNS as readonly string[]).includes(scheme) ? scheme : DEFAULT_OPTIONS.scheme,
        filter: (FILTER_DESIGNS as readonly string[]).includes(filter) ? filter : DEFAULT_OPTIONS.filter,
      };
    }
  } catch { /* storage unavailable: fall back to defaults */ }
  return DEFAULT_OPTIONS;
}

export default function App() {
  const [opt, setOptState] = useState<Options>(loadOptions);
  const [screen, setScreen] = useState<Screen>("warn");
  const [history, setHistory] = useState<Screen[]>([]);
  const [cover, setCover] = useState("Bloom");
  const [entries, setEntries] = useState<Entry[]>(SEED);
  // The filter on Saved. Kept here so it survives opening an entry and going back; leaving Saved clears it, so nobody
  // comes back later to a list that seems to miss entries.
  const [filter, setFilter] = useState<RecordFilter>(NO_FILTER);
  useEffect(() => { if (screen !== "case" && screen !== "entry") setFilter(NO_FILTER); }, [screen]);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>({ kind: "Voice note", seconds: 0, incident: null });
  // The voice recording, kept here rather than on the voice screen so it outlives that screen: Back, the tabs and
  // quick exit all leave it running (or paused), and only Stop ends it. Started on the voice screen, or hidden from
  // the cover app by holding its progress bar. While there is one, opening Nura goes straight to the voice screen.
  const [rec, setRec] = useState<Recording | null>(null);
  // The microphone is on: a recording that is not paused. The rec dot shows while it is.
  const recording = rec !== null && rec.since !== null;
  const startRec = (hidden: boolean) => setRec((r) => r ?? { banked: 0, since: Date.now(), hidden });
  const pauseRec = () => setRec((r) => (r && r.since !== null ? { ...r, banked: r.banked + Date.now() - r.since, since: null } : r));
  const resumeRec = () => setRec((r) => (r && r.since === null ? { ...r, since: Date.now() } : r));
  // Set once they have done a practice (at least round 1), so its setup card stays marked.
  const [holdTried, setHoldTried] = useState(false);
  const [tapTried, setTapTried] = useState(false);
  const [toastText, toast] = useToast();
  // The cover app's habits and settings, kept here so they are still there the next time it opens.
  const [habits, setHabits] = useState<Habit[]>(HABITS);
  const [coverSettings, setCoverSettings] = useState<CoverSettings>(COVER_SETTINGS);

  // What the phone allows (simulated), and the phone's pop-up while it is asking. `then` gets whether it was allowed.
  const [perms, setPerms] = useState<Perms>(NO_PERMS);
  const [asking, setAsking] = useState<{ kind: PermKind; then: (ok: boolean) => void } | null>(null);
  /** Asks only when the phone still can: allowed goes on at once, blocked fails at once. */
  const askPerm = (kind: PermKind, then: (ok: boolean) => void = () => {}) => {
    if (perms[kind] === "granted") return then(true);
    if (perms[kind] === "blocked") return then(false);
    setAsking({ kind, then });
  };
  const answer = (ok: boolean) => {
    if (!asking) return;
    setPerms((p) => ({ ...p, [asking.kind]: ok ? "granted" : "blocked" }));
    setAsking(null);
    asking.then(ok);
  };
  // The phone's settings, simulated: a prototype can't open them, so it acts as if the person changed it there.
  const phoneSettings = (kind: PermKind, on: boolean) => {
    setPerms((p) => ({ ...p, [kind]: on ? "granted" : "blocked" }));
    toast(on ? "Prototype: as if allowed in the phone's settings" : "Prototype: as if turned off in the phone's settings");
  };
  /** Allow on a permission (setup, Settings, the error screens): asks, or the phone's settings once it no longer asks. */
  const allowPerm = (kind: PermKind, then: (ok: boolean) => void = () => {}) => {
    if (perms[kind] === "blocked") { phoneSettings(kind, true); then(true); return; }
    askPerm(kind, then);
  };

  const setOpt = (o: Options) => {
    setOptState(o);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(o)); } catch { /* ignore */ }
  };
  const clearSim = () => setOpt({ ...opt, sim: "off" });

  /* ---------- navigation ---------- */

  const go = (s: Screen) => {
    setHistory((h) => [...h, screen]);
    setScreen(s);
  };
  // "Record your voice" and "Take a photo or video" on Home: a simulated failure first, then Nura asks for the phone's
  // permission here too, for who skipped it in setup. Once allowed, no pop-up shows.
  const startCapture = (c: Capture) => {
    if (c === "note") return go("note");
    const kind: PermKind = c === "voice" ? "mic" : "camera";
    const denied: Screen = c === "voice" ? "micDenied" : "cameraDenied";
    if (opt.sim === (c === "voice" ? "mic" : "camera")) { clearSim(); return go(denied); }
    askPerm(kind, (ok) => go(ok ? c : denied));
  };
  const back = () => {
    setHistory((h) => { const p = h[h.length - 1] ?? "home"; setScreen(p); return h.slice(0, -1); });
  };
  const tab = (t: string) => { setHistory([]); setScreen(TAB_SCREEN[t]); };
  // Quick exit drops straight into the cover app, as if Nura was never open.
  const quickExit = () => { setHistory([]); setScreen("coverApp"); };
  const homeToAdd = () => { setHistory([]); setScreen("home"); };
  // The way into Nura (Bloom's 3 taps) lands on Home, or on the recording if there is one.
  const openNura = () => { setHistory([]); setScreen(rec !== null ? "voice" : "home"); };
  const openEntry = (id: number) => { setDetailId(id); go("entry"); };

  /* ---------- capture ---------- */

  // Nothing captured is stored: Home and Case always show the same sample entries.
  const commit = (d: Draft) => {
    setDraft(d);
    if (opt.sim === "upload") { clearSim(); go("uploadFailed"); return; }
    go("saved");
  };
  const finish = (kind: Kind, seconds = 0) => commit({ kind, seconds, incident: null });
  // "Add another" on Saved reopens the same kind of capture. History is cleared so Back from there goes to Home, not Saved.
  const addAnother = () => { setHistory([]); setScreen(KIND_SCREEN[draft.kind]); };

  // Quick exit lives in the nav bar, so the nav bar shows on every screen inside the app.
  const inApp = MAIN.includes(screen) || CAPTURE_SCREENS.includes(screen);

  /* ---------- hidden menu actions ---------- */

  const jump = (j: Jump) => {
    setHistory([]);
    if (j === "caseEmpty") { setEntries([]); setScreen("case"); return; }
    if (entries.length === 0) setEntries(SEED);
    setScreen(j);
  };
  // Back to a clean slate for the next participant, including the saved test options.
  const reset = () => {
    setOpt(DEFAULT_OPTIONS);
    setEntries(SEED); setCover("Bloom"); setDetailId(null);
    setDraft({ kind: "Voice note", seconds: 0, incident: null }); setRec(null); setHoldTried(false); setTapTried(false);
    setHabits(HABITS); setCoverSettings(COVER_SETTINGS); setPerms(NO_PERMS); setAsking(null);
    setHistory([]); setScreen("warn");
  };

  /* ---------- screens ---------- */

  let view: ReactNode = null;
  switch (screen) {
    case "warn": view = <Welcome onContinue={() => go("cover")} toast={toast} />; break;
    case "cover": view = <CoverChoice cover={cover} setCover={setCover} onContinue={() => go("way")} />; break;
    case "way": view = <WayIn cover={cover} onContinue={() => go("perms")}
      tapTried={tapTried} onTryTap={() => go("practiceTap")} holdTried={holdTried} onTryHold={() => go("practiceHold")} />; break;
    // Guided practice (two rounds), from setup or Settings. Back, or finishing, returns to where it was opened;
    // the setup card is marked once round 1 is done.
    case "perms": view = <Permissions perms={perms} onAllow={(k) => allowPerm(k)} onContinue={() => go("signin")} />; break;
    case "practiceTap":
      view = <TapPractice cover={cover} toast={toast} onExit={(learned) => { if (learned) setTapTried(true); back(); }} />;
      break;
    case "practiceHold":
      view = <HoldPractice cover={cover} toast={toast} onExit={(learned) => { if (learned) setHoldTried(true); back(); }} />;
      break;
    case "signin":
      view = <SignIn failOnce={opt.sim === "password"} onFailed={clearSim} onSignIn={() => { setHistory([]); setScreen("home"); }} />;
      break;
    case "coverApp":
      view = <CoverApp toast={toast} onUnlock={openNura} onRecord={() => { startRec(true); resumeRec(); }} canRecord={perms.mic === "granted"}
        focus={rec && { seconds: () => recordedSeconds(rec), running: rec.since !== null }} onSettings={() => setScreen("coverSettings")} />;
      break;
    // The cover app's own Settings. Back and its Home tab go to the cover app, never into Nura.
    case "coverSettings": view = <CoverSettingsScreen cover={cover} toast={toast} onHome={() => setScreen("coverApp")} />; break;
    case "home": view = <Home entries={entries} open={openEntry} start={startCapture} />; break;
    case "case": view = <Case key={opt.filter} design={opt.filter} filter={filter} setFilter={setFilter} entries={entries} open={openEntry} onAdd={homeToAdd} />; break;
    case "entry": view = <EntryDetail entry={entries.find((e) => e.id === detailId) ?? entries[0]} onBack={back} />; break;
    case "resources": view = <Resources toast={toast} />; break;
    case "settings":
      view = <Settings cover={cover} toast={toast} onPracticeTap={() => go("practiceTap")} onPracticeHold={() => go("practiceHold")}
        perms={perms} onPerm={(k, on) => (on ? allowPerm(k) : phoneSettings(k, false))} />;
      break;
    case "note": view = <Note onBack={back} onSave={() => finish("Written note")} />; break;
    case "voice":
      view = <Voice rec={rec} onStart={() => startRec(false)} onPause={pauseRec} onResume={resumeRec} onBack={back}
        onDone={(s) => { setRec(null); finish("Voice note", s); }} />;
      break;
    case "camera": view = <Camera onBack={back} onShutter={() => finish("Photo, 2 items")} />; break;
    case "saved": view = <Saved onAnother={addAnother} onDone={() => tab("Home")} />; break;
    case "micDenied":
      view = <MicDenied blocked={perms.mic === "blocked"} onBack={back} onAllow={() => allowPerm("mic", (ok) => ok && setScreen("voice"))} onNote={() => setScreen("note")} />;
      break;
    case "cameraDenied":
      view = <CameraDenied blocked={perms.camera === "blocked"} onBack={back} onAllow={() => allowPerm("camera", (ok) => ok && setScreen("camera"))} onNote={() => setScreen("note")} />;
      break;
    case "uploadFailed":
      view = <UploadFailed kind={draft.kind} onBack={back}
        onRetry={() => setScreen("saved")} onLater={() => tab("Home")} />;
      break;
  }

  return (
    <div className="w-full min-h-[100dvh] flex items-center justify-center bg-[#f2f2f2] sm:py-[24px]">
      <HiddenMenu opt={opt} setOpt={setOpt} jump={jump} reset={reset} perms={perms} setPerms={setPerms} />
      {/* Material 3 (outlined) styles everything inside the phone frame, in the colours of the picked scheme: see index.css. */}
      {/* data-nav="glass": the nav bar floats as a see-through glass pill (index.css, Floating glass nav). */}
      <div data-phone data-ds="m3" data-scheme={opt.scheme} data-nav={inApp ? "glass" : undefined} className="w-full h-[100dvh] sm:w-[360px] sm:h-[800px] sm:max-h-[calc(100dvh-48px)] sm:border-2 sm:border-[#1a1a1a] sm:rounded-[28px] flex flex-col bg-white relative overflow-hidden">
        {/* The drawn dot: Fake dot mode, or Real dot mode while the real mic is not open (yet). */}
        <StatusBar mic={recording} />
        <CoverContext.Provider value={{ habits, setHabits, settings: coverSettings, setSettings: setCoverSettings }}>
          {view}
        </CoverContext.Provider>
        {inApp && <BottomNav tabs={TABS} active={ACTIVE_TAB[screen] ?? "Home"} onSelect={tab} onHide={quickExit} />}
        {asking && <PermissionPopup kind={asking.kind} onAnswer={answer} />}
        <Toast text={toastText} />
      </div>
    </div>
  );
}
