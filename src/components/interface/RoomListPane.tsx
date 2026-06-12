// The room list — sidebar on iPad/desktop, full screen on phones.

import type { MockState } from "../../store";
import {
  Avatar,
  BellIcon,
  CheckIcon,
  GearIcon,
  LogoMark,
  MicIcon,
  PlusIcon,
  SearchIcon,
} from "./bits";

export function RoomListPane({ state, sidebar }: { state: MockState; sidebar: boolean }) {
  const tabs = state.teamTabs
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div
      className={sidebar ? "sidebar" : "iface"}
      style={sidebar ? { position: "relative" } : undefined}
    >
      <div className="rl-header">
        <LogoMark size={22} />
        <span className="rl-wordmark">Silicon Interface</span>
        <span className="spacer" />
        <span className="bell">
          <BellIcon size={17} />
        </span>
        <Avatar model={state.me.avatar} size={30} />
      </div>
      <div className="hairline-divider" />
      <div className="rl-search">
        <SearchIcon size={13} color="var(--muted-foreground)" />
        <span>{state.searchText || "search carbons + silicons"}</span>
      </div>
      <div className="rl-chips">
        <span className="chip">unread</span>
        <span className="chip">carbons</span>
        <span className="chip">silicons</span>
      </div>
      {state.showTeamTabs && tabs.length > 0 && (
        <div className="team-tabs">
          {tabs.map((t) => (
            <span key={t} className={`team-tab${t === state.activeTeamTab ? " active" : ""}`}>
              <Avatar model={{ kind: "initials", seed: t }} size={16} />
              {t}
            </span>
          ))}
          <span className="team-tab" style={{ border: "none" }}>
            others
          </span>
          <GearIcon size={15} color="var(--muted-foreground)" />
        </div>
      )}
      <div style={{ flex: 1, overflow: "hidden", marginTop: 6 }}>
        {state.rooms.map((room) => (
          <div key={room.id} className={`room-row${room.active && sidebar ? " active" : ""}`}>
            <Avatar model={{ kind: "initials", seed: room.name }} size={38} />
            <div className="room-main">
              <div className="room-name-line">
                <span className="room-name">{room.name}</span>
                <span className="room-time">{room.time}</span>
              </div>
              <div className="room-preview">
                {room.voice ? (
                  <>
                    <CheckIcon size={11} color="var(--muted-foreground)" />
                    <MicIcon size={11} color="var(--muted-foreground)" />
                    <span>voice note</span>
                  </>
                ) : (
                  <span>{room.preview}</span>
                )}
                {room.unread > 0 && (
                  <span className="unread-badge" style={{ marginLeft: "auto" }}>
                    {room.unread}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="fab">
        <PlusIcon size={19} />
      </div>
    </div>
  );
}
