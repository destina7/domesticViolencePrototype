import { useEffect, useState } from "react";
import { BLOCKED_TEXT } from "../data";
import type { Kind } from "../data";
import { Body, Button, Card, CloudDone, Heading, Label, Placeholder, Spacer, TopBar, fmtTime } from "../ui";

type Common = { onBack: () => void };

/* ---------- Written note ---------- */

export function Note({ onBack, onSave }: Common & { onSave: () => void }) {
  const [text, setText] = useState("");
  return (
    <>
      <TopBar title="Write a note" onBack={onBack} pill />
      <Body>
        <Card strong>
          <Label>Date and time</Label>
          <p className="f-s text-[14px]">Tue 13 Oct, 21:14</p>
          <p className="f-r text-[12px] text-[#666]">Set automatically</p>
        </Card>
        <textarea data-t="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="Take your time. Write it in your own words, there is no right or wrong way."
          className="border-[#c7c7c7] border-[1.5px] rounded-[16px] p-[14px] flex-1 min-h-[160px] f-r text-[14px] placeholder:text-[#666] outline-none focus:border-[#1a1a1a] resize-none" />
        <p className="flex items-center gap-[4px] f-r text-[12px] text-[#666]">
          {/* Inline size: the icon font's own CSS sets 24 px and wins over a Tailwind text size class. */}
          <span data-symbol data-saved-tick aria-hidden className="material-symbols-outlined leading-none shrink-0" style={{ fontSize: 14 }}>check</span>
          Saved as you type. Only you can read it.
        </p>
        <Button onClick={onSave}>Save note</Button>
      </Body>
    </>
  );
}

/* ---------- Voice note ---------- */

const BARS = [10, 18, 28, 20, 34, 44, 30, 40, 26, 36, 46, 32, 22, 38, 28, 16, 24, 12];

/**
 * A voice recording, kept by App so it outlives the voice screen (Back and quick exit leave it running).
 * banked = ms recorded before the last pause; since = when it last started or resumed (Date.now()), null while paused;
 * hidden = started from the cover app by holding its progress bar, without opening Nura.
 * Wall-clock based, so the time is right however long Nura was closed.
 */
export type Recording = { banked: number; since: number | null; hidden: boolean };

export const recordedSeconds = (r: Recording | null) =>
  r ? Math.floor((r.banked + (r.since === null ? 0 : Date.now() - r.since)) / 1000) : 0;

/**
 * Shows and controls the recording App keeps. Opening the screen starts one if there is none; a running or paused one
 * carries on from its time, not from 0. Back leaves it as it is. Only the big Stop button ends it and saves it.
 */
export function Voice({ rec, onStart, onPause, onResume, onBack, onDone }: Common & {
  rec: Recording | null; onStart: () => void; onPause: () => void; onResume: () => void; onDone: (seconds: number) => void;
}) {
  useEffect(() => { onStart(); }, []);
  // Redraw the timer a few times a second; the time itself comes from the recording.
  const [, tick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 250);
    return () => window.clearInterval(id);
  }, []);
  const paused = rec !== null && rec.since === null;
  const sec = recordedSeconds(rec);

  return (
    <>
      <TopBar title="Voice note" onBack={onBack} pill />
      <Body center>
        <Spacer />
        <span className="border-[#1a1a1a] border-[1.5px] rounded-full px-[10px] py-[2px] flex items-center gap-[6px] f-m text-[12px]">
          <span data-fill="primary" className={`size-[8px] rounded-full bg-[#1a1a1a] ${paused ? "opacity-30" : ""}`} />{paused ? "Paused" : "Recording"}
        </span>
        <p className="f-b text-[40px] tabular-nums">{fmtTime(sec)}</p>
        <div data-wave className="flex items-center gap-[4px] h-[52px]" aria-hidden>
          {BARS.map((h, i) => (
            <span key={i} className="w-[4px] rounded-full bg-[#c7c7c7] origin-center"
              // One smooth wave per 1.4 s loop; each bar runs 1/6 of a loop behind the one before it, so the wave travels.
              // The delays are negative, so every bar is already moving when the screen opens.
              style={{ height: h, animation: paused ? "none" : `wave 1.4s ease-in-out ${((i % 6) / 6 - 1) * 1.4}s infinite` }} />
          ))}
        </div>
        {rec?.hidden && (
          <p data-hidden-rec className="f-s text-[13px] text-[#1a1a1a] text-center max-w-[260px]">Started while Nura was hidden. Stop it when you're safe.</p>
        )}
        <p className="f-r text-[12px] text-[#666] text-center">Saving safely inside the app as you go.</p>
        <Spacer />
        <div className="flex items-end justify-center gap-[44px] pb-[14px]">
          <button onClick={paused ? onResume : onPause} className="flex flex-col items-center gap-[4px]">
            {/* Material Symbols pause_circle / play_circle: the circle is part of the icon, so no border of our own.
                The size is set inline: the icon font's own 24 px rule beats Tailwind's text-[48px]. */}
            {/* An outlined action like Try now: an off-white circle with a blue outline and a blue icon (index.css) */}
            <span data-pause-btn aria-hidden className="flex items-center justify-center size-[48px] rounded-full border-[1.5px]">
              <span className="material-symbols-outlined leading-none" style={{ fontSize: 26, fontVariationSettings: "'FILL' 1" }}>{paused ? "play_arrow" : "pause"}</span>
            </span>
            <span className="f-m text-[11px]">{paused ? "Resume" : "Pause"}</span>
          </button>
          <button onClick={() => onDone(sec)} aria-label="Stop" className="flex flex-col items-center gap-[4px] active:scale-95 transition-transform">
            <span data-fill="action" className="bg-[#1a1a1a] rounded-full size-[84px] flex items-center justify-center">
              <span className="bg-white size-[16px] rounded-[3px]" />
            </span>
            <span className="f-s text-[12px]">Stop</span>
          </button>
          <span className="w-[48px]" />
        </div>
      </Body>
    </>
  );
}

/* ---------- Photo or video ---------- */

export function Camera({ onBack, onShutter }: Common & { onShutter: () => void }) {
  const [mode, setMode] = useState<"Photo" | "Video">("Photo");
  const modeBtn = (m: "Photo" | "Video") => (
    <button data-t="choice" onClick={() => setMode(m)}
      className={`border-[1.5px] rounded-[16px] w-[76px] h-[44px] f-s text-[14px] ${mode === m ? "border-[#1a1a1a]" : "border-[#c7c7c7] text-[#666]"}`}>{m}</button>
  );
  return (
    <>
      <TopBar title="Photo or video" onBack={onBack} pill />
      {/* data-camera: with the floating glass nav this gets room underneath, so the shutter is not hidden behind the nav */}
      <div data-camera className="flex flex-1 flex-col gap-[12px] min-h-0 pt-[8px] pb-[16px] w-full">
        <Placeholder className="flex-1 w-full rounded-none border-x-0">Camera view</Placeholder>
        <div className="flex items-center justify-center gap-[28px] h-[68px]">
          {modeBtn("Photo")}
          <button data-shutter aria-label="Shutter" onClick={onShutter}
            className="border-[#1a1a1a] border-[2.5px] rounded-full size-[68px] shadow-[inset_0_0_0_5px_#fff] bg-white active:scale-95 transition-transform" />
          {modeBtn("Video")}
        </div>
      </div>
    </>
  );
}

/* ---------- Saved ---------- */

export function Saved({ onAnother, onDone }: { onAnother: () => void; onDone: () => void }) {
  return (
    <>
      {/* No top bar title: the big "Saved" below says it already. It is the screen's heading, for screen readers too. */}
      <Body center>
        <Spacer />
        {/* The same cloud as Home: saved online, not only on this phone. */}
        <CloudDone />
        <h1 className="f-b text-[26px]">Saved</h1>
        <p className="f-r text-[13px] text-[#666] text-center w-[240px]">Tue 13 Oct, 21:14. Saved online, encrypted. You can find it under Saved.</p>
        <Spacer />
        <Button onClick={onAnother}>Add another</Button>
        <Button variant="outline" onClick={onDone}>Done</Button>
      </Body>
    </>
  );
}

/* ---------- Failure states (triggered from the hidden menu) ---------- */

/**
 * Laid out like Saved: an icon and the message in the middle, the two actions at the bottom where the thumb reaches.
 * The icon is not red (it is not an emergency). It is dark green: icons are green, and the dark shade keeps it apart
 * from the brand green of the Saved cloud.
 */
function Failure(p: Common & { icon: string; topTitle: string; title: string; text: string; primary: string; secondary: string; onPrimary: () => void; onSecondary: () => void }) {
  return (
    <>
      <TopBar title={p.topTitle} onBack={p.onBack} pill />
      <Body center>
        <Spacer />
        {/* Dark green, the brand's icon colour in a more serious shade; grey without a colour scheme */}
        <span data-fail-icon aria-hidden style={{ fontSize: 84, width: 84, height: 84, color: "var(--c-on-primary-container, #666)" }}
          className="material-symbols-outlined flex items-center justify-center leading-none shrink-0">{p.icon}</span>
        <div className="w-[260px] text-center"><Heading>{p.title}</Heading></div>
        <p className="f-r text-[13px] text-[#666] text-center w-[250px]">{p.text}</p>
        <Spacer />
        <Button onClick={p.onPrimary}>{p.primary}</Button>
        <Button variant="outline" onClick={p.onSecondary}>{p.secondary}</Button>
      </Body>
    </>
  );
}

/** `blocked`: the phone no longer asks, so the button opens the phone's settings instead. */
export function MicDenied(p: Common & { blocked: boolean; onAllow: () => void; onNote: () => void }) {
  return <Failure icon="mic_off" topTitle="Voice note" onBack={p.onBack} title="Nura needs the microphone"
    text={p.blocked ? `${BLOCKED_TEXT} You can still write a note.` : "Without it, voice notes cannot be recorded. You can still write a note or take a photo."}
    primary={p.blocked ? "Open settings" : "Allow microphone"} secondary="Write a note instead" onPrimary={p.onAllow} onSecondary={p.onNote} />;
}

// The way out is a written note: the only way to add to the record that needs no access to the phone (no camera, no mic).
export function CameraDenied(p: Common & { blocked: boolean; onAllow: () => void; onNote: () => void }) {
  return <Failure icon="no_photography" topTitle="Photo or video" onBack={p.onBack} title="Nura needs the camera"
    text={p.blocked ? `${BLOCKED_TEXT} You can still write a note.` : "Without it, photos and videos cannot be taken. You can still write a note or record your voice."}
    primary={p.blocked ? "Open settings" : "Allow camera"} secondary="Write a note instead" onPrimary={p.onAllow} onSecondary={p.onNote} />;
}

export function UploadFailed(p: Common & { kind: Kind; onRetry: () => void; onLater: () => void }) {
  const thing = p.kind === "Voice note" ? "recording" : p.kind === "Photo, 2 items" ? "photo" : "note";
  return <Failure icon="cloud_off" topTitle={p.kind === "Photo, 2 items" ? "Photo or video" : p.kind} onBack={p.onBack} title="Not saved yet"
    text={`There is no connection. Your ${thing} is kept on this phone until it can be saved.`}
    primary="Try again" secondary="Keep it for later" onPrimary={p.onRetry} onSecondary={p.onLater} />;
}
