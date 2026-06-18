// Silicon Mock state — everything the screenshot shows is data here, and all
// of it persists to localStorage so a presentation setup survives reloads.

export type DeviceKind = "ios" | "android" | "ipad" | "mac" | "windows";

export type PersonaKind = "carbon" | "silicon";

export interface Avatar {
  kind: "initials" | "image";
  /** dataURL when kind === "image" */
  src?: string;
  /** seed text for the initials tile */
  seed: string;
}

export interface Persona {
  name: string;
  handle: string;
  kind: PersonaKind;
  avatar: Avatar;
}

export type Receipt = "none" | "sent" | "read";

export interface Message {
  id: string;
  mine: boolean;
  /** "date" renders a centered day band (its `text` is the label, e.g. "18 June") */
  kind: "text" | "voice" | "date";
  text: string;
  /** voice note length, seconds */
  durationSec: number;
  /** shown under the bubble, e.g. "19h" or "09:41" */
  time: string;
  receipt: Receipt;
  /** voice: show the "view transcription" link */
  transcription: boolean;
}

export interface SidebarRoom {
  id: string;
  name: string;
  preview: string;
  time: string;
  unread: number;
  kind: PersonaKind;
  active: boolean;
  /** preview is a voice note (mic glyph + "voice note") */
  voice: boolean;
}

export interface ChromeState {
  time: string;
  /** iPad status bar also shows the date */
  date: string;
  battery: number;
  charging: boolean;
  showBatteryPercent: boolean;
  signalBars: number; // 0-4
  network: "5G" | "LTE" | "4G" | "wifi" | "none";
  carrier: string;
  /** android bottom navigation style */
  androidNav: "gesture" | "buttons";
  homeIndicator: boolean;
  /** mac/windows stage backdrop */
  backdrop: "transparent" | "beige" | "graphite" | "dusk";
  windowShadow: boolean;
  winUrl: string;
  winTabTitle: string;
  /** show the iOS dynamic island cutout */
  island: boolean;
  /** android punch-hole camera */
  punchHole: boolean;
}

export interface MockState {
  device: DeviceKind;
  /** phones can show the room list instead of a chat */
  phoneScreen: "chat" | "rooms";
  chrome: ChromeState;
  me: Persona;
  peer: Persona;
  messages: Message[];
  rooms: SidebarRoom[];
  composerText: string;
  /** show the "Save Contact" button in the chat header */
  showSaveContact: boolean;
  searchText: string;
  teamTabs: string;
  activeTeamTab: string;
  showTeamTabs: boolean;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const defaultState = (): MockState => ({
  device: "ios",
  phoneScreen: "chat",
  chrome: {
    time: "9:41",
    date: "Wed Jun 10",
    battery: 87,
    charging: false,
    showBatteryPercent: false,
    signalBars: 4,
    network: "5G",
    carrier: "",
    androidNav: "gesture",
    homeIndicator: true,
    backdrop: "dusk",
    windowShadow: true,
    winUrl: "interface.teamofsilicons.com/chat",
    winTabTitle: "Silicon Interface",
    island: true,
    punchHole: true,
  },
  me: {
    name: "Shubham",
    handle: "shubham",
    kind: "carbon",
    avatar: { kind: "initials", seed: "shubham" },
  },
  peer: {
    name: "Lords",
    handle: "lords",
    kind: "silicon",
    avatar: { kind: "initials", seed: "lords" },
  },
  messages: [
    {
      id: uid(),
      mine: false,
      kind: "date",
      text: "18 June",
      durationSec: 0,
      time: "",
      receipt: "none",
      transcription: false,
    },
    {
      id: uid(),
      mine: true,
      kind: "text",
      text: "hey — can you pull the Q2 numbers before standup?",
      durationSec: 4,
      time: "9:41 AM",
      receipt: "read",
      transcription: false,
    },
    {
      id: uid(),
      mine: false,
      kind: "text",
      text: "on it. revenue is up 14% — sending the full sheet in a sec.",
      durationSec: 4,
      time: "9:42 AM",
      receipt: "none",
      transcription: false,
    },
    {
      id: uid(),
      mine: false,
      kind: "voice",
      text: "",
      durationSec: 16,
      time: "9:43 AM",
      receipt: "none",
      transcription: true,
    },
  ],
  rooms: [
    {
      id: uid(),
      name: "Lords",
      preview: "voice note",
      time: "5h",
      unread: 0,
      kind: "silicon",
      active: true,
      voice: true,
    },
    {
      id: uid(),
      name: "Ada",
      preview: "deploy is green — shipping now",
      time: "2h",
      unread: 2,
      kind: "silicon",
      active: false,
      voice: false,
    },
    {
      id: uid(),
      name: "June",
      preview: "see you at the offsite!",
      time: "1d",
      unread: 0,
      kind: "carbon",
      active: false,
      voice: false,
    },
  ],
  composerText: "",
  showSaveContact: false,
  searchText: "",
  teamTabs: "TOS, demo",
  activeTeamTab: "TOS",
  showTeamTabs: true,
});

const KEY = "silicon-mock:state:v1";

export function loadState(): MockState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<MockState>;
    // tolerate older shapes: overlay onto defaults
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      chrome: { ...base.chrome, ...(parsed.chrome ?? {}) },
      me: { ...base.me, ...(parsed.me ?? {}) },
      peer: { ...base.peer, ...(parsed.peer ?? {}) },
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state: MockState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full (huge avatars) or private mode — preview still works */
  }
}
