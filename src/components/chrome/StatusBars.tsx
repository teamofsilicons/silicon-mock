// System chrome: iOS / iPadOS / Android status bars and bottom bars. Drawn
// from scratch as vectors so every element is controllable and crisp.

import type { ChromeState } from "../../store";

// ---- shared glyphs ---------------------------------------------------------

function SignalBars({ bars, height = 11 }: { bars: number; height?: number }) {
  const heights = [0.36, 0.55, 0.75, 1];
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 1.5 }}>
      {heights.map((f, i) => (
        <span
          key={i}
          style={{
            width: 3,
            height: Math.round(height * f),
            borderRadius: 1,
            background: "currentColor",
            opacity: i < bars ? 1 : 0.3,
          }}
        />
      ))}
    </span>
  );
}

function WifiGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 24 18" fill="none" aria-hidden>
      <path
        d="M12 16.2c.9 0 1.7-.74 1.7-1.65 0-.9-.8-1.65-1.7-1.65s-1.7.74-1.7 1.65c0 .9.8 1.65 1.7 1.65z"
        fill="currentColor"
      />
      <path
        d="M7.6 10.6a6.7 6.7 0 0 1 8.8 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M4.4 7.1a11.2 11.2 0 0 1 15.2 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IosBattery({ level, charging, percent }: { level: number; charging: boolean; percent: boolean }) {
  const fill = Math.max(0.06, Math.min(1, level / 100));
  const low = level <= 20 && !charging;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      {percent && (
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0 }}>{level}</span>
      )}
      <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
        <span
          style={{
            width: 25,
            height: 13,
            borderRadius: 4,
            border: "1.1px solid currentColor",
            opacity: 0.5,
            display: "inline-block",
          }}
        />
        <span
          style={{
            position: "absolute",
            left: 2,
            top: 2,
            bottom: 2,
            width: 21 * fill,
            borderRadius: 2,
            background: charging ? "#28c840" : low ? "#ff3b30" : "currentColor",
          }}
        />
        <span
          style={{
            width: 1.6,
            height: 4.4,
            background: "currentColor",
            opacity: 0.5,
            borderRadius: "0 2px 2px 0",
            marginLeft: 1,
          }}
        />
        {charging && (
          <svg
            width="9"
            height="13"
            viewBox="0 0 10 16"
            style={{ position: "absolute", left: 8, top: 0 }}
          >
            <path d="M6 0L0 9h3.4L3 16l6.4-9.4H5.8L6 0z" fill="#1a1a1a" stroke="#ede8e0" strokeWidth="0.7" />
          </svg>
        )}
      </span>
    </span>
  );
}

function AndroidBattery({ level, charging }: { level: number; charging: boolean }) {
  const fill = Math.max(0.08, Math.min(1, level / 100));
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <svg width="12" height="17" viewBox="0 0 12 17" aria-hidden>
        <rect x="4" y="0" width="4" height="2.4" rx="0.8" fill="currentColor" opacity="0.5" />
        <rect x="0.6" y="1.8" width="10.8" height="15" rx="2.4" fill="currentColor" opacity="0.3" />
        <rect
          x="0.6"
          y={1.8 + 15 * (1 - fill)}
          width="10.8"
          height={15 * fill}
          rx="2.4"
          fill="currentColor"
        />
      </svg>
      {charging && (
        <svg width="7" height="10" viewBox="0 0 10 16" style={{ position: "absolute", left: 3, top: 4 }}>
          <path d="M6 0L0 9h3.4L3 16l6.4-9.4H5.8L6 0z" fill="#ede8e0" />
        </svg>
      )}
    </span>
  );
}

// ---- bars -------------------------------------------------------------------

export function IosStatusBar({ chrome, ipad }: { chrome: ChromeState; ipad: boolean }) {
  return (
    <div className="ios-status">
      <span className="ios-left">
        <span>{chrome.time}</span>
        {ipad && chrome.date && <span style={{ fontWeight: 400 }}>{chrome.date}</span>}
        {!ipad && chrome.carrier && (
          <span style={{ fontSize: 12, fontWeight: 500 }}>{chrome.carrier}</span>
        )}
      </span>
      <span className="ios-right">
        {chrome.network !== "wifi" && chrome.network !== "none" && (
          <>
            <SignalBars bars={chrome.signalBars} height={ipad ? 9 : 11} />
            <span style={{ fontSize: ipad ? 11 : 14, fontWeight: 600, letterSpacing: 0 }}>
              {chrome.network}
            </span>
          </>
        )}
        {chrome.network === "wifi" && <WifiGlyph size={ipad ? 13 : 16} />}
        <IosBattery
          level={chrome.battery}
          charging={chrome.charging}
          percent={chrome.showBatteryPercent}
        />
      </span>
    </div>
  );
}

export function AndroidStatusBar({ chrome }: { chrome: ChromeState }) {
  return (
    <div className="android-status">
      <span>{chrome.time}</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
        {chrome.network !== "none" && chrome.network !== "wifi" && (
          <span style={{ fontSize: 12, fontWeight: 500 }}>{chrome.network}</span>
        )}
        {chrome.network === "wifi" ? <WifiGlyph size={15} /> : <SignalBars bars={chrome.signalBars} height={11} />}
        <AndroidBattery level={chrome.battery} charging={chrome.charging} />
        {chrome.showBatteryPercent && (
          <span style={{ fontSize: 12.5, fontWeight: 500 }}>{chrome.battery}%</span>
        )}
      </span>
    </div>
  );
}

export function AndroidNavButtons() {
  return (
    <div className="android-nav-buttons">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 4l-8 8 8 8" />
      </svg>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
      </svg>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="4" width="16" height="16" />
      </svg>
    </div>
  );
}
