// Assembles the exportable screenshot node for the chosen device: system
// chrome + the recreated interface at exact CSS-pixel dimensions.

import { DEVICES } from "../devices";
import type { MockState } from "../store";
import {
  AndroidNavButtons,
  AndroidStatusBar,
  IosStatusBar,
} from "./chrome/StatusBars";
import { MacWindow, WindowsBrowser } from "./chrome/Windows";
import { ChatPane } from "./interface/ChatPane";
import { RoomListPane } from "./interface/RoomListPane";

function SplitLayout({
  state,
  topInset,
  bottomInset = 0,
}: {
  state: MockState;
  topInset: number;
  bottomInset?: number;
}) {
  return (
    <div className="iface in-window" style={{ paddingTop: topInset, paddingBottom: bottomInset }}>
      <div className="split">
        <RoomListPane state={state} sidebar />
        <ChatPane state={state} mobile={false} />
      </div>
    </div>
  );
}

function PhoneContent({ state, top, bottom }: { state: MockState; top: number; bottom: number }) {
  return (
    <div style={{ position: "absolute", inset: 0, paddingTop: top, paddingBottom: bottom, display: "flex" }}>
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
        {state.phoneScreen === "chat" ? (
          <ChatPane state={state} mobile />
        ) : (
          <RoomListPane state={state} sidebar={false} />
        )}
      </div>
    </div>
  );
}

export function DeviceFrame({ state }: { state: MockState }) {
  const spec = DEVICES[state.device];
  const { chrome } = state;

  if (state.device === "ios") {
    return (
      <div className="shot" style={{ width: spec.w, height: spec.h }}>
        {chrome.island && <div className="dynamic-island" />}
        <IosStatusBar chrome={chrome} ipad={false} />
        <PhoneContent state={state} top={54} bottom={chrome.homeIndicator ? 24 : 0} />
        {chrome.homeIndicator && <div className="home-indicator" />}
      </div>
    );
  }

  if (state.device === "android") {
    const navButtons = chrome.androidNav === "buttons";
    return (
      <div className="shot" style={{ width: spec.w, height: spec.h }}>
        {chrome.punchHole && <div className="punch-hole" />}
        <AndroidStatusBar chrome={chrome} />
        <PhoneContent state={state} top={38} bottom={navButtons ? 44 : 20} />
        {navButtons ? <AndroidNavButtons /> : <div className="android-nav-gesture" />}
      </div>
    );
  }

  if (state.device === "ipad") {
    return (
      <div className="shot ipad" style={{ width: spec.w, height: spec.h }}>
        <IosStatusBar chrome={chrome} ipad />
        <SplitLayout state={state} topInset={24} bottomInset={chrome.homeIndicator ? 18 : 0} />
        {chrome.homeIndicator && <div className="home-indicator" />}
      </div>
    );
  }

  // desktop: a floating window over a backdrop
  const backdropClass =
    chrome.backdrop === "transparent" ? "" : ` backdrop-${chrome.backdrop}`;
  const pad = 64;
  return (
    <div
      className={`shot desktop-stage${backdropClass}`}
      style={{ width: spec.w, height: spec.h, padding: pad }}
    >
      {state.device === "mac" ? (
        <MacWindow chrome={chrome} width={spec.w - pad * 2} height={spec.h - pad * 2}>
          {/* traffic lights float over the canvas; header clears them */}
          <SplitLayout state={state} topInset={28} />
        </MacWindow>
      ) : (
        <WindowsBrowser chrome={chrome} width={spec.w - pad * 2} height={spec.h - pad * 2}>
          <SplitLayout state={state} topInset={0} />
        </WindowsBrowser>
      )}
    </div>
  );
}
