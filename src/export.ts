import { toPng } from "html-to-image";

import { DEVICES } from "./devices";
import type { DeviceKind } from "./store";

export async function exportShot(node: HTMLElement, device: DeviceKind): Promise<void> {
  const spec = DEVICES[device];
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
}
