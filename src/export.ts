import { toPng } from "html-to-image";

import { DEVICES } from "./devices";
import type { DeviceKind } from "./store";

export async function exportShot(node: HTMLElement, device: DeviceKind): Promise<void> {
  const spec = DEVICES[device];

  // The thread scrolls inside `.msgs`, but html-to-image clones the DOM and
  // drops the live scrollTop — a scrolled thread would otherwise snap back to
  // the bottom in the capture. Freeze the current scroll offset into a real
  // transform on the track so the export matches exactly what's on screen,
  // then restore it afterwards.
  const msgs = node.querySelector<HTMLElement>(".msgs");
  const track = node.querySelector<HTMLElement>(".msgs-track");
  const scrolled = msgs && track ? msgs.scrollTop : 0;
  const prevTransform = track?.style.transform ?? "";
  const prevOverflow = msgs?.style.overflowY ?? "";
  if (msgs && track && scrolled > 0) {
    track.style.transform = `translateY(${-scrolled}px)`;
    msgs.style.overflowY = "hidden";
  }

  try {
    const dataUrl = await toPng(node, {
      pixelRatio: spec.scale,
      width: spec.w,
      height: spec.h,
      style: {
        // neutralize the preview zoom transform for the capture
        transform: "none",
      },
      // embed the Google fonts so text renders in the capture
      skipFonts: false,
      cacheBust: true,
    });
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `silicon-mock-${device}-${Date.now()}.png`;
    a.click();
  } finally {
    if (msgs && track && scrolled > 0) {
      track.style.transform = prevTransform;
      msgs.style.overflowY = prevOverflow;
    }
  }
}
