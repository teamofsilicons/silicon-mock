// Small shared pieces of the recreated interface: the vector brand mark,
// flat square avatars, hand-drawn glyph icons (no icon-font dependency so
// exports never miss a glyph).

import type { Avatar as AvatarModel } from "../../store";

const LOGO_SQUARES: Array<[number, number]> = [
  [0, 68.9],
  [21.2, 21.2],
  [21.2, 116.6],
  [68.9, 0],
  [68.9, 137.8],
  [137.8, 68.9],
  [116.6, 21.2],
  [116.6, 116.6],
];

export function LogoMark({ size = 22, color = "#181818" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 186 186" aria-hidden>
      {LOGO_SQUARES.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={47.7} height={47.7} fill={color} />
      ))}
      <rect
        x={41.0577}
        y={92.75}
        width={72.7806}
        height={72.7806}
        transform="rotate(-45 41.0577 92.75)"
        fill={color}
      />
    </svg>
  );
}

// deterministic two-tone initials tile, mirroring the flat square avatars
const TILE_BGS = ["#e3ddd2", "#e5e0d7", "#d9d2c4", "#cfc7b8"];

function hashSeed(seed: string): number {
  let h = 5381;
  for (let i = 0; i < seed.length; i++) h = (h * 33) ^ seed.charCodeAt(i);
  return Math.abs(h);
}

export function Avatar({ model, size }: { model: AvatarModel; size: number }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (model.kind === "image" && model.src) {
    return (
      <div className="avatar" style={style}>
        <img src={model.src} alt="" />
      </div>
    );
  }
  const bg = TILE_BGS[hashSeed(model.seed || "si") % TILE_BGS.length];
  const initial = (model.seed || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="avatar" style={{ ...style, background: bg }}>
      {initial}
    </div>
  );
}

// ---- glyphs --------------------------------------------------------------

type IconProps = { size?: number; color?: string; strokeWidth?: number };

const baseProps = ({ size = 16, color = "currentColor", strokeWidth = 1.7 }: IconProps) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: color,
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const ChevronLeft = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export const SearchIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);

export const BellIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
);

export const PlusIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const PaperclipIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M21.4 11.05l-8.49 8.49a5 5 0 0 1-7.07-7.07l8.49-8.49a3.33 3.33 0 0 1 4.71 4.71l-8.5 8.49a1.67 1.67 0 0 1-2.36-2.36l7.78-7.78" />
  </svg>
);

export const MicIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <rect x="9" y="2.5" width="6" height="11.5" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <path d="M12 18v3.5" />
  </svg>
);

export const CheckIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const DoubleCheckIcon = (p: IconProps) => (
  <svg {...baseProps(p)} viewBox="0 0 28 24" width={(p.size ?? 16) * 1.15}>
    <path d="M16 6L5 17l-4-4" />
    <path d="M26 6L15 17l-1.6-1.6" />
  </svg>
);

export const PlayIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);

export const PersonPlusIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <circle cx="9.5" cy="8" r="3.5" />
    <path d="M3.5 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    <path d="M19 8v6M16 11h6" />
  </svg>
);

export const ArrowUpIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export const GearIcon = (p: IconProps) => (
  <svg {...baseProps(p)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h0a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55h0a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v0a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z" />
  </svg>
);

/** deterministic voice-note waveform bars from a message id */
export function Waveform({ seed, bars = 34 }: { seed: string; bars?: number }) {
  const h = hashSeed(seed);
  const heights: number[] = [];
  let x = h;
  for (let i = 0; i < bars; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    heights.push(5 + (x % 19));
  }
  return (
    <div className="voice-wave">
      {heights.map((v, i) => (
        <span key={i} style={{ height: v }} />
      ))}
    </div>
  );
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
