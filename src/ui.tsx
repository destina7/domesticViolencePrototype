import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export function QuickExit({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label="Quick exit" data-quick-exit
      className="bg-white border-[#1a1a1a] border-[2.5px] flex items-center px-[12px] min-h-[36px] rounded-[12px] shrink-0 f-b text-[13px] text-[#1a1a1a] whitespace-nowrap hover:bg-[#f5f5f5] active:scale-95 transition-transform">
      Quick exit
    </button>
  );
}

export function Chip({ children, quiet, solid, onClick }: { children: ReactNode; quiet?: boolean; solid?: boolean; onClick?: () => void }) {
  const cls = `border-[1.5px] flex items-center px-[10px] py-[2px] rounded-full shrink-0 f-m text-[12px] whitespace-nowrap ${
    solid ? "bg-[#1a1a1a] border-[#1a1a1a] text-white" : quiet ? "border-[#c7c7c7] text-[#666]" : "border-[#1a1a1a] text-[#1a1a1a]"}`;
  const t = solid ? "chip-solid" : quiet ? "chip-quiet" : "chip";
  return onClick ? <button data-t={t} onClick={onClick} className={`${cls} min-h-[32px] px-[12px]`}>{children}</button> : <span data-t={t} className={cls}>{children}</span>;
}

export function StatusBar({ mic }: { mic?: boolean }) {
  // The wireframes show a fake phone status bar. Hidden on real phones, which have their own.
  return (
    <div className="hidden sm:flex h-[28px] shrink-0 items-center justify-between px-[18px] f-r text-[10px] text-[#666] select-none">
      <span>21:14</span>
      {/* The rec dot: the microphone is on, in Nura or hidden behind the cover app. */}
      <span className="flex items-center">{mic && <span data-rec-dot className="flex items-center gap-[4px] f-s text-[#1a1a1a]"><span className="size-[6px] rounded-full bg-[#1a1a1a]" />rec&nbsp;&nbsp;</span>}wifi · batt</span>
    </div>
  );
}

/**
 * Back as an off-white pill with an outline, so it stands out from the screen behind it. Used on the practice screens
 * and the three "add an entry" flows. The colours come from the palette (the card colour and the outline colour);
 * the outline meets WCAG's 3:1 for controls against the background.
 */
export function BackPill({ onClick }: { onClick: () => void }) {
  return (
    <button data-back-pill onClick={onClick}
      style={{ background: "var(--c-surface, #fff)", borderColor: "var(--c-outline, #777)" }}
      className="flex items-center gap-[4px] h-[36px] pl-[8px] pr-[14px] rounded-full border shrink-0 f-m text-[13px] text-[#1a1a1a] shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
      <span data-symbol aria-hidden className="material-symbols-outlined leading-none" style={{ fontSize: 20 }}>arrow_back</span>
      Back
    </button>
  );
}

/** `pill` shows Back as a BackPill instead of the plain arrow. */
export function TopBar({ title, onBack, right, pill }: { title: string; onBack?: () => void; right?: ReactNode; pill?: boolean }) {
  return (
    <header className="w-full shrink-0">
      <div className="flex gap-[10px] items-center min-h-[56px] px-[16px] py-[6px] w-full max-w-[560px] mx-auto">
        {/* Back: the keyboard_backspace arrow from Material Symbols, in a 40 px round tap area. */}
        {onBack && pill && <BackPill onClick={onBack} />}
        {onBack && !pill && (
          <button onClick={onBack} aria-label="Back" className="flex items-center justify-center size-[40px] -ml-[8px] rounded-full shrink-0 hover:bg-[#ebebeb]">
            <span data-symbol aria-hidden className="material-symbols-outlined text-[24px] leading-none text-[#1a1a1a]">keyboard_backspace</span>
          </button>
        )}
        <p className="flex-1 min-w-0 f-b text-[20px] text-[#1a1a1a] select-none">{title}</p>
        {right}
      </div>
    </header>
  );
}

/** `fade` fades the content out at the bottom edge instead of cutting it off, and hides the scrollbar. Use it when a Dock or the nav bar sits underneath. */
export function Body({ children, center, fade }: { children: ReactNode; center?: boolean; fade?: boolean }) {
  return (
    <main className={`flex flex-1 flex-col gap-[12px] min-h-0 overflow-y-auto px-[16px] py-[8px] w-full max-w-[560px] mx-auto ${center ? "items-center" : "items-stretch"} ${fade ? "fade-bottom no-scrollbar" : ""}`}>
      {children}
    </main>
  );
}

/** Fixed area under a scrolling Body, for actions that must always be in reach. The Body above scrolls; this never moves. */
export function Dock({ children }: { children: ReactNode }) {
  return (
    <div data-dock className="flex flex-col gap-[12px] shrink-0 px-[16px] pt-[8px] pb-[12px] w-full max-w-[560px] mx-auto">
      {children}
    </div>
  );
}

/** Outlined text field with its label in a notch on the outline (Material 3, index.css). */
export function Field({ label, value, onChange, type = "text", placeholder, maxLength }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder: string; maxLength?: number }) {
  return (
    <label data-t="field" className="border-[#1a1a1a] border-[1.5px] flex flex-col gap-[2px] justify-center min-h-[54px] px-[14px] py-[8px] rounded-[14px] w-full focus-within:shadow-[0_0_0_2px_#1a1a1a]">
      <span className="f-m text-[10px] text-[#666] tracking-[0.6px] uppercase">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength}
        className="f-r text-[14px] text-[#1a1a1a] placeholder:text-[#666] outline-none bg-transparent" />
    </label>
  );
}

export function Spacer() {
  return <div className="flex-1" />;
}

export function Heading({ children }: { children: ReactNode }) {
  return <p className="f-b text-[22px] text-[#1a1a1a]">{children}</p>;
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="f-m text-[11px] text-[#666] tracking-[0.66px] uppercase">{children}</p>;
}

export function Foot({ children }: { children: ReactNode }) {
  return <p className="f-r text-[12px] text-[#666] text-center">{children}</p>;
}

type Icon = "square" | "round";

/** `icon` draws a wireframe placeholder shape; `symbol` draws a real Material Symbols icon by name (e.g. "mic") instead. */
export function Button({ children, onClick, variant = "primary", icon, symbol, size = "normal" }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "outline"; icon?: Icon; symbol?: string; size?: "tall" | "mid" | "normal" }) {
  const styles = {
    primary: "bg-[#1a1a1a] border-[#1a1a1a] text-white hover:bg-[#333]",
    secondary: "border-[#c7c7c7] text-[#1a1a1a] hover:bg-[#f5f5f5]",
    outline: "border-[#1a1a1a] text-[#1a1a1a] hover:bg-[#f5f5f5]",
  }[variant];
  const h = { tall: "min-h-[64px]", mid: "min-h-[54px]", normal: "min-h-[52px]" }[size];
  return (
    <button onClick={onClick} data-t={`btn-${variant}`}
      className={`border-2 flex items-center ${icon || symbol ? "justify-start gap-[10px]" : "justify-center"} ${h} px-[16px] py-[6px] rounded-[16px] w-full shrink-0 f-s text-[15px] transition-colors active:scale-[0.99] ${styles}`}>
      {/* Takes the button's text colour. */}
      {symbol && <span data-symbol aria-hidden className="material-symbols-outlined flex items-center justify-center size-[22px] text-[22px] shrink-0">{symbol}</span>}
      {!symbol && icon && <span className={`border-[1.5px] size-[20px] shrink-0 ${variant === "primary" ? "border-white" : "border-[#1a1a1a]"} ${icon === "round" ? "rounded-[10px]" : "rounded-[6px]"}`} />}
      {children}
    </button>
  );
}

export function Placeholder({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div data-t="placeholder" className={`bg-[#ebebeb] border-[#c7c7c7] border-[1.5px] border-dashed flex flex-col items-center justify-center p-[6px] rounded-[16px] shrink-0 ${className}`}>
      {children && <p className="f-m text-[11px] text-[#666] text-center max-w-[160px]">{children}</p>}
    </div>
  );
}

/** `lead` draws a wireframe placeholder at the start of the row; `symbol` draws a real Material Symbols icon there instead. */
export function ListItem({ title, sub, lead, symbol, trail, selected, onClick }: { title: string; sub?: string; lead?: Icon | "image"; symbol?: string; trail?: ReactNode; selected?: boolean; onClick?: () => void }) {
  const cls = `border-[1.5px] flex gap-[12px] items-center min-h-[58px] px-[14px] py-[8px] rounded-[14px] w-full shrink-0 text-left ${selected ? "border-[#1a1a1a]" : "border-[#c7c7c7]"} ${onClick ? "hover:bg-[#f7f7f7] transition-colors cursor-pointer" : ""}`;
  const inner = (
    <>
      {/* 24 px set inline, like the other icons: the icon font's own size rule beats Tailwind's text size classes. */}
      {symbol && <span data-symbol aria-hidden style={{ fontSize: 24 }} className="material-symbols-outlined flex items-center justify-center size-[24px] leading-none shrink-0 text-[#1a1a1a]">{symbol}</span>}
      {!symbol && lead === "round" && <span data-t="radio" className={`border-[#1a1a1a] border-[1.5px] rounded-[10px] size-[20px] shrink-0 ${selected ? "bg-[#1a1a1a] shadow-[inset_0_0_0_3px_#fff]" : ""}`} />}
      {!symbol && lead === "square" && <span className="border-[#1a1a1a] border-[1.5px] rounded-[6px] size-[20px] shrink-0" />}
      {!symbol && lead === "image" && <Placeholder className="size-[40px]" />}
      <span className="flex flex-1 flex-col gap-[2px] min-w-0">
        <span className="f-s text-[14px] text-[#1a1a1a]">{title}</span>
        {sub && <span className="f-r text-[12px] text-[#666]">{sub}</span>}
      </span>
      {trail}
    </>
  );
  return onClick ? <div data-t="row" role="button" tabIndex={0} onClick={onClick} onKeyDown={(e) => e.key === "Enter" && onClick()} className={cls}>{inner}</div> : <div data-t="row" className={cls}>{inner}</div>;
}

export function Chevron() {
  return <span className="f-r text-[20px] leading-none text-[#1a1a1a] shrink-0">›</span>;
}

export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={(e) => { e.stopPropagation(); onChange(!on); }}
      className={`border-[#1a1a1a] border-[1.5px] relative rounded-[13px] w-[44px] h-[26px] shrink-0 transition-colors ${on ? "bg-[#1a1a1a]" : "bg-white"}`}>
      <span className={`absolute top-[3.5px] rounded-full size-[16px] transition-all ${on ? "left-[21.5px] bg-white" : "left-[3.5px] bg-[#1a1a1a]"}`} />
    </button>
  );
}

export function Card({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return <div data-t={strong ? "card-strong" : "card"} className={`border-[1.5px] flex flex-col gap-[6px] items-start p-[12px] rounded-[16px] w-full shrink-0 ${strong ? "border-[#1a1a1a]" : "border-[#c7c7c7]"}`}>{children}</div>;
}

/** Emergency block shared by the setup screen and Resources. Deliberately not a tel: link, so testers on a real phone never dial 112. */
export function DangerCard({ onCall }: { onCall: () => void }) {
  return (
    <div data-t="danger" className="border-[#c7c7c7] border-[1.5px] flex flex-col gap-[10px] p-[12px] rounded-[16px] shrink-0">
      <p className="f-s text-[15px]">Are you in danger right now?</p>
      <Button onClick={onCall}>Call 112</Button>
    </div>
  );
}

export function TextLine({ w }: { w: number }) {
  return <div className="bg-[#ebebeb] h-[8px] rounded-[4px] max-w-full" style={{ width: w }} />;
}

export function CheckMark({ size = 84 }: { size?: number }) {
  return (
    <div data-check className="border-[#1a1a1a] border-[2.5px] flex items-center justify-center rounded-full shrink-0" style={{ width: size, height: size }}>
      <svg width={size * 0.45} height={size * 0.45} viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
    </div>
  );
}

/** Saved online: Material Symbols cloud_done (a cloud with a check). Used where Nura tells people their entries are
 *  safe, so they know the record is not only on this phone. Takes the brand colour (index.css). */
/** The saved cloud (cloud with a tick). `empty` draws the cloud without the tick, for when nothing is saved yet. */
export function CloudDone({ size = 84, empty }: { size?: number; empty?: boolean }) {
  // Size set inline: the icon font's own 24 px rule beats Tailwind's text size classes.
  return <span data-cloud data-symbol aria-hidden style={{ fontSize: size, width: size, height: size }}
    className="material-symbols-outlined flex items-center justify-center leading-none shrink-0">{empty ? "cloud" : "cloud_done"}</span>;
}

export const NAV_HEIGHT = 66;

/** Tabs that use a real icon (Material Symbols name). Every other tab keeps the wireframe square for now. */
const TAB_ICON: Record<string, string> = { Home: "home", Saved: "list_alt", Resources: "volunteer_activism", Settings: "settings" };
const HIDE_ICON = "exit_to_app";

/** Bottom tab bar. When `onHide` is given a black "Hide" tab (quick exit) is added at the right.
 *  `icons` maps tab names to Material Symbols names (Nura's tabs by default); a tab not in it gets the wireframe square. */
export function BottomNav({ tabs, active, onSelect, onHide, icons = TAB_ICON }: { tabs: string[]; active: string; onSelect: (t: string) => void; onHide?: () => void; icons?: Record<string, string> }) {
  return (
    <nav className="w-full shrink-0 bg-white">
      <div className="bg-[#c7c7c7] h-[1.5px] w-full" />
      <div className="flex px-[4px] py-[6px] w-full max-w-[560px] mx-auto">
        {/* The tabs (places) in their own group, apart from Hide (an action), so the floating glass nav can split them.
            4 shares for 4 tabs and 1 for Hide, so every tab is the same width as before. */}
        <div data-tabs className="flex min-w-0" style={{ flex: `${tabs.length} ${tabs.length} 0%` }}>
        {tabs.map((t) => {
          const on = t === active;
          return (
            <button key={t} onClick={() => onSelect(t)} className="flex flex-1 flex-col gap-[3px] items-center justify-center min-h-[52px] min-w-0">
              {icons[t] ? (
                // Real icon from the Material Symbols font. Filled when the tab is active. Other tabs still use the wireframe square.
                <span data-icon data-on={on || undefined} aria-hidden style={{ fontVariationSettings: `'FILL' ${on ? 1 : 0}` }}
                  className={`material-symbols-outlined flex items-center justify-center size-[22px] text-[22px] ${on ? "text-[#1a1a1a]" : "text-[#666]"}`}>{icons[t]}</span>
              ) : (
                <span className={`border-[#1a1a1a] border-[1.5px] rounded-[6px] size-[22px] ${on ? "bg-[#1a1a1a]" : ""}`} />
              )}
              <span className={`text-[11px] whitespace-nowrap ${on ? "f-s text-[#1a1a1a]" : "f-r text-[#666]"}`}>{t}</span>
            </button>
          );
        })}
        </div>
        {onHide && (
          <button onClick={onHide} aria-label="Hide (quick exit)" data-quick-exit className="flex flex-1 flex-col gap-[3px] items-center justify-center min-h-[52px] min-w-0 bg-[#1a1a1a] rounded-[16px] active:scale-95 transition-transform">
            <span data-icon aria-hidden className="material-symbols-outlined flex items-center justify-center size-[22px] text-[22px] text-white">{HIDE_ICON}</span>
            <span className="f-s text-[11px] text-white whitespace-nowrap">Hide</span>
          </button>
        )}
      </div>
    </nav>
  );
}

export function Toast({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="absolute inset-x-[16px] top-[64px] sm:top-[92px] z-50 flex justify-center pointer-events-none">
      <div className="bg-[#1a1a1a] text-white f-m text-[12px] rounded-full px-[14px] py-[8px] shadow-lg">{text}</div>
    </div>
  );
}

export function useToast(): [string | null, (t: string) => void] {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (!text) return;
    const t = window.setTimeout(() => setText(null), 1800);
    return () => window.clearTimeout(t);
  }, [text]);
  return [text, setText];
}

/** Counts up while `running`, for visual timers only. */
export function useTimer(running: boolean) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);
  return sec;
}

export const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
