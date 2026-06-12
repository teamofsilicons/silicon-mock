// Desktop shells: the Mac app window (hidden titlebar, traffic lights floating
// over the canvas — exactly how SiliconInterfaceMac draws itself) and a
// Chromium-on-Windows browser window (the Windows build of the interface is
// the web app).

import type { ReactNode } from "react";

import type { ChromeState } from "../../store";
import { LogoMark } from "../interface/bits";

export function MacWindow({
  chrome,
  width,
  height,
  children,
}: {
  chrome: ChromeState;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`mac-window${chrome.windowShadow ? " shadow" : ""}`}
      style={{ width, height }}
    >
      <div className="traffic-lights">
        <span className="tl-close" />
        <span className="tl-min" />
        <span className="tl-max" />
      </div>
      {children}
    </div>
  );
}

export function WindowsBrowser({
  chrome,
  width,
  height,
  children,
}: {
  chrome: ChromeState;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`win-window${chrome.windowShadow ? " shadow" : ""}`}
      style={{ width, height, display: "flex", flexDirection: "column" }}
    >
      <div className="win-tabstrip">
        <div className="win-tab">
          <LogoMark size={13} />
          <span
            style={{
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              flex: 1,
            }}
          >
            {chrome.winTabTitle}
          </span>
          <span style={{ color: "#5f6368", fontSize: 13, lineHeight: 1 }}>×</span>
        </div>
        <div className="win-controls">
          <span>—</span>
          <span>▢</span>
          <span>✕</span>
        </div>
      </div>
      <div className="win-urlbar">
        <span className="win-navicons">
          <span>←</span>
          <span style={{ opacity: 0.4 }}>→</span>
          <span>⟳</span>
        </span>
        <span className="win-url">
          <svg width="11" height="12" viewBox="0 0 12 14" fill="none" stroke="#5f6368" strokeWidth="1.4">
            <rect x="1" y="6" width="10" height="7" rx="1.4" />
            <path d="M3.5 6V4.4a2.5 2.5 0 0 1 5 0V6" />
          </svg>
          {chrome.winUrl}
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>{children}</div>
    </div>
  );
}
