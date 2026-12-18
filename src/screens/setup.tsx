import { useState } from "react";
import type { ReactNode } from "react";
import { Body, Button, Card, Chip, DangerCard, Dock, Field, Foot, Heading, Label, ListItem, Spacer, TextLine, TopBar } from "../ui";
import { BLOCKED_TEXT, COVERS } from "../data";
import type { Perm, PermKind, Perms } from "../data";
import { HoldRingArt, TapRingArt } from "./illustrations";
import { HIDDEN_REC, WAY_IN } from "./cover";

// Setup screens only collect choices for the test. Nothing is saved or applied.

/** First screen of setup. Emergency help comes before anything else; the warning about being found is on the next screen. */
export function Welcome({ onContinue, toast }: { onContinue: () => void; toast: (t: string) => void }) {
  return (
    <>
      <TopBar title="Nura" />
      <Body>
        <Heading>A private space, just for you</Heading>
        <Card strong>
          <p className="f-s text-[14px]">About us</p>
          <p className="f-r text-[13px] text-[#666]">Nura helps you keep a safe record of what happens to you, with notes, voice notes and photos. Only you can see it, and you decide if you ever share it.</p>        </Card>
        <DangerCard onCall={() => toast("Prototype: no call is made")} />
      </Body>
      {/* Same place as Continue on the next screen, so the button does not jump between steps. */}
      <Dock>
        <Button onClick={onContinue}>Let's set it up</Button>
        <Foot>Setup screen for this device</Foot>
      </Dock>
    </>
  );
}

export function CoverChoice({ cover, setCover, onContinue }: { cover: string; setCover: (c: string) => void; onContinue: () => void }) {
  return (
    <>
      <TopBar title="Nura" />
      <Body fade>
        <Heading>Hide Nura behind another app</Heading>
        <Card strong>
          <p className="f-s text-[14px]">Someone checking your phone could open this app. Choose another app to show them instead. Nura stays hidden behind it.</p>
          {/* Names the app picked below, so it changes as they choose. */}
          <p className="f-r text-[12px] text-[#999]">Anyone who opens Nura will only see {cover}.</p>
        </Card>
        <Label>Choose how Nura looks on your phone</Label>
        {COVERS.map((c) => (
          <ListItem key={c.name} lead="round" title={c.name} sub={c.sub} selected={cover === c.name}
            onClick={() => setCover(c.name)} trail={cover === c.name ? <Chip>Chosen</Chip> : undefined} />
        ))}
      </Body>
      {/* Continue stays in reach however long the list of cover apps gets. */}
      <Dock>
        <Button onClick={onContinue}>Continue</Button>
        {/* Answers "how do I get into Nura then?" before they ask. The next screen says it can be changed in Settings. */}
        <Foot>Next, you'll learn your secret way in.</Foot>
      </Dock>
    </>
  );
}

/**
 * One way in, as a Material 3 outlined card: no fill, 1 px outline, 12 px corners, no shadow.
 * The top 80% is media (a grey placeholder for an image or animation of the gesture), edge to edge like M3 card media.
 * The text and a small outlined Try now button sit along the bottom with M3's 16 px padding.
 * Try now runs whatever the screen passes in; a tried card gets a darker outline.
 */
function WayCard({ text, on, onTry, media }: { text: string; on: boolean; onTry: () => void; media?: ReactNode }) {
  return (
    <div data-t="way-card" className={`flex-1 grid grid-rows-[4fr_1fr] min-h-[220px] bg-transparent rounded-[12px] border overflow-hidden transition-colors ${on ? "border-[#1a1a1a]" : "border-[#c7c7c7]"}`}>
      {/* 4fr / 1fr rows: the media takes exactly 80% of the card, whatever its height. */}
      {/* The illustration sits absolutely inside, so it scales to fit the media area instead of stretching the card. */}
      <div className="relative min-h-0 bg-[#ebebeb] flex items-center justify-center f-m text-[12px] text-[#999]">
        {media ? <div className="absolute inset-0 p-[10px] flex items-center justify-center">{media}</div> : "Add content"}
      </div>
      <div data-way-text className="flex items-center gap-[12px] px-[16px] py-[8px]">
        <p className="flex-1 min-w-0 f-r text-[13px] leading-[18px] text-[#1a1a1a]">{text}</p>
        {/* M3 outlined button, small: 32 px tall, full pill, 1 px outline, medium-weight label. */}
        <button data-t="btn-small" onClick={onTry} className="shrink-0 h-[32px] px-[14px] rounded-full border border-[#767676] f-m text-[13px] text-[#1a1a1a] hover:bg-[#f2f2f2]">Try now</button>
      </div>
    </div>
  );
}

/**
 * Setup 3/5. Card 1 is the way in (tap the cover app's progress bar 3 times), card 2 the hidden recording (hold it for 3 seconds).
 * Each card's Try now opens its practice (`onTryTap`, `onTryHold`); `tapTried` / `holdTried` mark a card once
 * round 1 is done.
 */
export function WayIn({ cover, onContinue, onTryTap, tapTried, onTryHold, holdTried }: {
  cover: string; onContinue: () => void; onTryTap: () => void; tapTried: boolean; onTryHold: () => void; holdTried: boolean;
}) {
  // The texts name the cover app chosen on the previous screen (Bloom unless another was picked).
  return (
    <>
      <TopBar title="Nura" />
      <Body fade>
        <Heading>Your private way in</Heading>
        {/* The two cards share the space left on the screen, one above the other. */}
        <div className="flex-1 flex flex-col gap-[10px]">
          <WayCard text={WAY_IN.text(cover)} on={tapTried} onTry={onTryTap} media={<TapRingArt cover={cover} />} />
          <WayCard text={HIDDEN_REC.text(cover)} on={holdTried} onTry={onTryHold} media={<HoldRingArt cover={cover} />} />
        </div>
      </Body>
      <Dock>
        <Button onClick={onContinue}>Continue</Button>
        {/* The gestures themselves are fixed; what Settings offers is both practices again (Settings → Practice). */}
        <Foot>You can practise both again anytime in Settings.</Foot>
      </Dock>
    </>
  );
}

/** A permission's button: Allow, or Settings once the phone no longer asks (then only its settings can change it). */
export const permLabel = (p: Perm) => (p === "blocked" ? "Settings" : "Allow");

/**
 * Setup 4/5 · Allow recording: the microphone and the camera, each with its own Allow button, so the phone's pop-up
 * only shows when it is tapped: never both at once, never by surprise. It comes right after the tutorial, so people
 * know why Nura asks, and before the hidden recording can ever be used: otherwise the phone would show its pop-up on top
 * of the cover app, in front of whoever is there. Both are optional: Continue always works, and Nura asks again from
 * Home. No promise of safety: "Let Nura record when you need it", "It only records when you start it".
 */
export function Permissions({ perms, onAllow, onContinue }: { perms: Perms; onAllow: (k: PermKind) => void; onContinue: () => void }) {
  const row = (k: PermKind, symbol: string, title: string, sub: string) => {
    const p = perms[k];
    return (
      <ListItem symbol={symbol} title={title} sub={p === "blocked" ? BLOCKED_TEXT : sub}
        trail={p === "granted" ? <Chip>Allowed</Chip> : (
          <button data-t="btn-small" aria-label={`${permLabel(p)}: ${title}`} onClick={() => onAllow(k)}
            className="shrink-0 h-[32px] px-[14px] rounded-full border border-[#767676] f-m text-[13px] text-[#1a1a1a] hover:bg-[#f2f2f2]">{permLabel(p)}</button>
        )} />
    );
  };
  return (
    <>
      <TopBar title="Nura" />
      <Body fade>
        <Heading>Let Nura record when you need it</Heading>
        <Card strong>
          <p className="f-s text-[14px]">Nura uses your microphone and camera to save voice notes, photos and videos.</p>
          <p className="f-r text-[12px] text-[#666]">It only records when you start it.</p>
        </Card>
        {/* data-group: one card with both as rows inside (index.css) */}
        <div data-group className="flex flex-col gap-[12px]">
          {row("mic", "mic", "Microphone", "For voice notes and hidden recording")}
          {row("camera", "photo_camera", "Camera", "For photos and videos")}
        </div>
        {/* Honest about the dot: the phone shows it while the mic or camera is on, and Nura can't hide it. */}
        <p className="f-r text-[12px] text-[#666]">Good to know: your phone may show a small dot at the top of the screen while the microphone or camera is on. Nura can't hide it.</p>
      </Body>
      <Dock>
        <Button onClick={onContinue}>Continue</Button>
        {/* Says what is missed without the microphone, instead of blocking Continue */}
        <Foot>{perms.mic === "granted" ? "You can change this anytime in Settings." : "Hidden recording won't work until you allow the microphone."}</Foot>
      </Dock>
    </>
  );
}

const PERM_ASK: Record<PermKind, { title: string; text: string }> = {
  // The phone names the app by its installed name: Bloom, the standard cover app, never Nura. The reasons are neutral
  // too (before: "Allow Nura to record audio evidence").
  mic: { title: "\u201CBloom\u201D Would Like to Access the Microphone", text: "Used for voice notes." },
  camera: { title: "\u201CBloom\u201D Would Like to Access the Camera", text: "Used for photos and videos." },
};

/**
 * The phone's own permission pop-up, drawn like iPhone's (simulated: nothing is really asked). Don't Allow is final,
 * like on iPhone: after it, only the phone's settings can allow it.
 */
export function PermissionPopup({ kind, onAnswer }: { kind: PermKind; onAnswer: (allowed: boolean) => void }) {
  const { title, text } = PERM_ASK[kind];
  const btn = "flex-1 min-h-[44px] text-[17px] text-[#0a84ff] hover:bg-black/5";
  return (
    // Not themed: it belongs to the phone, not to Nura, so it uses no colour roles.
    <div data-system className="absolute inset-0 z-[60] flex items-center justify-center bg-black/30 px-[40px]">
      <div role="alertdialog" aria-label={title} className="w-[270px] rounded-[14px] bg-[#f2f2f2]/95 backdrop-blur text-center text-black overflow-hidden"
        style={{ fontFamily: "-apple-system, 'SF Pro Text', system-ui, sans-serif" }}>
        <div className="px-[16px] pt-[19px] pb-[15px] flex flex-col gap-[4px]">
          <p className="text-[17px] leading-[22px]" style={{ fontWeight: 600 }}>{title}</p>
          <p className="text-[13px] leading-[17px]">{text}</p>
        </div>
        <div className="flex border-t border-black/20">
          <button className={btn} onClick={() => onAnswer(false)}>Don't Allow</button>
          <button className={`${btn} border-l border-black/20`} style={{ fontWeight: 600 }} onClick={() => onAnswer(true)}>Allow</button>
        </div>
      </div>
    </div>
  );
}

/**
 * Any input signs in. `failOnce` shows the sign-in error the first time (set from the hidden menu).
 * The error never says which of the two was wrong: "that password does not match" would tell someone trying an email
 * (a hacker, or an abuser checking a partner's email) that it has a Nura account. The real app must also give the same
 * answer, in the same time, for an email with no account, and the account and password-reset steps must not tell either.
 */
export function SignIn({ onSignIn, failOnce, onFailed }: { onSignIn: () => void; failOnce: boolean; onFailed: () => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [reset, setReset] = useState(false);
  const submit = () => {
    setReset(false);
    if (failOnce) { setError(true); onFailed(); } else onSignIn();
  };
  // A neutral notice (off-white, outlined, an icon): not green, which means "safe / saved", and not red, which is only
  // for Call 112.
  const notice = (icon: string, title: string, text: string) => (
    <div data-t="card" role="status" className="border-[#c7c7c7] border-[1.5px] flex gap-[12px] items-start p-[12px] rounded-[16px]">
      <span aria-hidden className="material-symbols-outlined leading-none shrink-0 text-[#1a1a1a]" style={{ fontSize: 22 }}>{icon}</span>
      <div className="flex flex-col gap-[4px] min-w-0">
        <p className="f-s text-[14px]">{title}</p>
        <p className="f-r text-[12px] text-[#666]">{text}</p>
      </div>
    </div>
  );
  return (
    <>
      <TopBar title="Nura" />
      <Body>
        <Heading>Welcome back</Heading>
        <Field label="Email" value={email} onChange={setEmail} placeholder="name@example.com" />
        <Field label="Password" type="password" value={pw} onChange={(v) => { setPw(v); setError(false); }} placeholder="••••••••" />
        {error && !reset && notice("info", "We couldn't sign you in.", "The email or password is not right. Check both and try again.")}
        {/* Says the same whether or not the email has an account, so it gives nothing away either */}
        {reset && notice("mail", "Check your email", "If there's an account with this email, we've sent a link to set a new password.")}
        <Button onClick={submit}>Sign in</Button>
        <Button variant="secondary" onClick={onSignIn}>New here? Create an account</Button>
        {/* Always there, so a failed sign-in is never a dead end */}
        {!reset && (
          <button onClick={() => setReset(true)} style={{ color: "var(--c-action-ink, #1a1a1a)" }}
            className="self-center min-h-[44px] px-[12px] f-m text-[14px] underline underline-offset-[3px]">Forgot password?</button>
        )}
        <Spacer />
        <Card strong>
          <p className="f-s text-[13px]">What Nura stores</p>
          <TextLine w={290} /><TextLine w={200} />
        </Card>
      </Body>
    </>
  );
}
