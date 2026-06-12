import type { DeviceKind } from "./store";

// CSS-pixel canvas per device; `scale` is the export pixelRatio that lands on
// the device's true panel resolution.

export interface DeviceSpec {
  label: string;
  w: number;
  h: number;
  scale: number;
  exportNote: string;
}

export const DEVICES: Record<DeviceKind, DeviceSpec> = {
  ios: { label: "iPhone", w: 393, h: 852, scale: 3, exportNote: "1179×2556" },
  android: { label: "Android", w: 412, h: 915, scale: 2.625, exportNote: "1082×2402" },
  ipad: { label: "iPad", w: 1366, h: 1024, scale: 2, exportNote: "2732×2048" },
  mac: { label: "Mac", w: 1440, h: 900, scale: 2, exportNote: "2880×1800" },
  windows: { label: "Windows", w: 1536, h: 864, scale: 2, exportNote: "3072×1728" },
};
