import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DeviceFrame } from "./components/DeviceFrame";
import { Panel } from "./components/panel/Panel";
import { DEVICES } from "./devices";
import { exportShot } from "./export";
import type { MockState } from "./store";
import { loadState, saveState } from "./store";

export default function App() {
  const [state, setState] = useState<MockState>(() => loadState());
  const [exporting, setExporting] = useState(false);
  const [zoom, setZoom] = useState(0.7);
  const shotRef = useRef<HTMLDivElement>(null);

  // persist (debounced) — uploaded avatars are dataURLs, so writes can be heavy
  useEffect(() => {
    const t = window.setTimeout(() => saveState(state), 250);
    return () => window.clearTimeout(t);
  }, [state]);

  const patch = useCallback(
    (updater: (s: MockState) => MockState) => setState(updater),
    [],
  );

  const spec = DEVICES[state.device];

  const doExport = async () => {
    const node = shotRef.current?.firstElementChild as HTMLElement | null;
    if (!node) return;
    setExporting(true);
    try {
      await exportShot(node, state.device);
    } finally {
      setExporting(false);
    }
  };

  const fitZoom = useMemo(() => zoom, [zoom]);

  return (
    <div className="app">
      <Panel state={state} patch={patch} />
      <div className="stage-wrap">
        <div className="stage-bar">
          <span>
            {spec.label} · {spec.w}×{spec.h} → {spec.exportNote}px
          </span>
          <span className="grow" />
          <span>zoom</span>
          <input
            type="range"
            min={0.25}
            max={1.25}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            style={{ width: 120 }}
          />
          <button className="export-btn" onClick={() => void doExport()} disabled={exporting}>
            {exporting ? "exporting…" : "Export PNG"}
          </button>
        </div>
        <div className="stage">
          <div
            ref={shotRef}
            style={{
              transform: `scale(${fitZoom})`,
              transformOrigin: "center",
              flex: "none",
            }}
          >
            <DeviceFrame state={state} />
          </div>
        </div>
      </div>
    </div>
  );
}
