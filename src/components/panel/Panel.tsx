// The editor column: device picker, system-chrome knobs, identities, the
// conversation editor, and sidebar rooms. Every field writes through to the
// single MockState, which App persists to localStorage.

import type { ChangeEvent } from "react";

import { DEVICES } from "../../devices";
import type {
  DeviceKind,
  Message,
  MockState,
  Persona,
  SidebarRoom,
} from "../../store";
import { defaultState, uid } from "../../store";

type Patch = (updater: (s: MockState) => MockState) => void;

function Seg<T extends string>({
  value,
  options,
  onPick,
}: {
  value: T;
  options: Array<{ v: T; label: string }>;
  onPick: (v: T) => void;
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.v} className={o.v === value ? "on" : ""} onClick={() => onPick(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function Text({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function readFileAsDataUrl(e: ChangeEvent<HTMLInputElement>, cb: (dataUrl: string) => void) {
  const f = e.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => cb(String(reader.result));
  reader.readAsDataURL(f);
}

function PersonaEditor({
  title,
  persona,
  onChange,
  showKind,
}: {
  title: string;
  persona: Persona;
  onChange: (p: Persona) => void;
  showKind: boolean;
}) {
  return (
    <div className="section">
      <h3>{title}</h3>
      <div className="row">
        <Text label="name" value={persona.name} onChange={(name) => onChange({ ...persona, name })} />
        <Text
          label="handle"
          value={persona.handle}
          onChange={(handle) => onChange({ ...persona, handle })}
        />
      </div>
      {showKind && (
        <div className="row">
          <label className="inline">kind</label>
          <Seg
            value={persona.kind}
            options={[
              { v: "silicon", label: "silicon" },
              { v: "carbon", label: "carbon" },
            ]}
            onPick={(kind) => onChange({ ...persona, kind })}
          />
        </div>
      )}
      <div className="row">
        <label className="inline">avatar</label>
        <Seg
          value={persona.avatar.kind}
          options={[
            { v: "initials", label: "initials" },
            { v: "image", label: "image" },
          ]}
          onPick={(kind) => onChange({ ...persona, avatar: { ...persona.avatar, kind } })}
        />
      </div>
      {persona.avatar.kind === "image" ? (
        <div className="row">
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              readFileAsDataUrl(e, (src) =>
                onChange({ ...persona, avatar: { ...persona.avatar, kind: "image", src } }),
              )
            }
          />
        </div>
      ) : (
        <div className="row">
          <Text
            label="initials seed"
            value={persona.avatar.seed}
            onChange={(seed) => onChange({ ...persona, avatar: { ...persona.avatar, seed } })}
          />
        </div>
      )}
    </div>
  );
}

function MessageEditor({
  message,
  index,
  count,
  patch,
}: {
  message: Message;
  index: number;
  count: number;
  patch: Patch;
}) {
  const update = (m: Partial<Message>) =>
    patch((s) => ({
      ...s,
      messages: s.messages.map((x) => (x.id === message.id ? { ...x, ...m } : x)),
    }));
  const move = (dir: -1 | 1) =>
    patch((s) => {
      const i = s.messages.findIndex((x) => x.id === message.id);
      const j = i + dir;
      if (j < 0 || j >= s.messages.length) return s;
      const next = [...s.messages];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...s, messages: next };
    });
  const remove = () =>
    patch((s) => ({ ...s, messages: s.messages.filter((x) => x.id !== message.id) }));

  return (
    <div className="msg-card">
      <div className="row">
        {message.kind !== "date" && (
          <Seg
            value={message.mine ? "mine" : "theirs"}
            options={[
              { v: "theirs", label: "received" },
              { v: "mine", label: "sent" },
            ]}
            onPick={(v) => update({ mine: v === "mine" })}
          />
        )}
        <Seg
          value={message.kind}
          options={[
            { v: "text", label: "text" },
            { v: "voice", label: "voice" },
            { v: "date", label: "date" },
          ]}
          onPick={(v) => update({ kind: v })}
        />
        <span style={{ flex: 1 }} />
        <button className="mini-btn" onClick={() => move(-1)} disabled={index === 0}>
          ↑
        </button>
        <button className="mini-btn" onClick={() => move(1)} disabled={index === count - 1}>
          ↓
        </button>
        <button className="mini-btn" onClick={remove}>
          ✕
        </button>
      </div>
      {message.kind === "date" ? (
        <div className="row">
          <Text
            label="date band label"
            value={message.text}
            onChange={(text) => update({ text })}
            placeholder="18 June"
          />
        </div>
      ) : message.kind === "text" ? (
        <div className="row">
          <textarea
            value={message.text}
            onChange={(e) => update({ text: e.target.value })}
            placeholder="message text"
          />
        </div>
      ) : (
        <div className="row">
          <Text
            label="duration (sec)"
            value={String(message.durationSec)}
            onChange={(v) => update({ durationSec: Math.max(1, Number(v) || 0) })}
          />
          <div className="field" style={{ paddingTop: 16 }}>
            <Check
              label="transcription link"
              checked={message.transcription}
              onChange={(transcription) => update({ transcription })}
            />
          </div>
        </div>
      )}
      {message.kind !== "date" && (
        <div className="row">
          <Text label="time label" value={message.time} onChange={(time) => update({ time })} />
          {message.mine ? (
            <div className="field">
              <span className="field-label">receipt</span>
              <Seg
                value={message.receipt}
                options={[
                  { v: "none", label: "—" },
                  { v: "sent", label: "✓" },
                  { v: "read", label: "✓✓" },
                ]}
                onPick={(receipt) => update({ receipt })}
              />
            </div>
          ) : (
            <div className="field" />
          )}
        </div>
      )}
    </div>
  );
}

function RoomEditor({ room, patch }: { room: SidebarRoom; patch: Patch }) {
  const update = (r: Partial<SidebarRoom>) =>
    patch((s) => ({
      ...s,
      rooms: s.rooms.map((x) => (x.id === room.id ? { ...x, ...r } : x)),
    }));
  const remove = () => patch((s) => ({ ...s, rooms: s.rooms.filter((x) => x.id !== room.id) }));
  return (
    <div className="msg-card">
      <div className="row">
        <Text label="name" value={room.name} onChange={(name) => update({ name })} />
        <Text label="time" value={room.time} onChange={(time) => update({ time })} />
        <button className="mini-btn" style={{ marginTop: 14 }} onClick={remove}>
          ✕
        </button>
      </div>
      <div className="row">
        <Text label="preview" value={room.preview} onChange={(preview) => update({ preview })} />
        <Text
          label="unread"
          value={String(room.unread)}
          onChange={(v) => update({ unread: Math.max(0, Number(v) || 0) })}
        />
      </div>
      <div className="row">
        <Check label="active" checked={room.active} onChange={(active) => update({ active })} />
        <Check label="voice preview" checked={room.voice} onChange={(voice) => update({ voice })} />
      </div>
    </div>
  );
}

export function Panel({ state, patch }: { state: MockState; patch: Patch }) {
  const { chrome } = state;
  const setChrome = (c: Partial<typeof chrome>) =>
    patch((s) => ({ ...s, chrome: { ...s.chrome, ...c } }));
  const isPhone = state.device === "ios" || state.device === "android";
  const isDesktop = state.device === "mac" || state.device === "windows";

  return (
    <div className="panel">
      <div className="section">
        <h3>Device</h3>
        <Seg
          value={state.device}
          options={(Object.keys(DEVICES) as DeviceKind[]).map((d) => ({
            v: d,
            label: DEVICES[d].label,
          }))}
          onPick={(device) => patch((s) => ({ ...s, device }))}
        />
        {isPhone && (
          <div className="row" style={{ marginTop: 8 }}>
            <label className="inline">screen</label>
            <Seg
              value={state.phoneScreen}
              options={[
                { v: "chat", label: "conversation" },
                { v: "rooms", label: "room list" },
              ]}
              onPick={(phoneScreen) => patch((s) => ({ ...s, phoneScreen }))}
            />
          </div>
        )}
      </div>

      <div className="section">
        <h3>System chrome</h3>
        {!isDesktop && (
          <>
            <div className="row">
              <Text label="time" value={chrome.time} onChange={(time) => setChrome({ time })} />
              {state.device === "ipad" ? (
                <Text label="date" value={chrome.date} onChange={(date) => setChrome({ date })} />
              ) : (
                <Text
                  label="carrier (optional)"
                  value={chrome.carrier}
                  onChange={(carrier) => setChrome({ carrier })}
                />
              )}
            </div>
            <div className="row">
              <label className="inline">battery {chrome.battery}%</label>
              <input
                type="range"
                min={1}
                max={100}
                value={chrome.battery}
                onChange={(e) => setChrome({ battery: Number(e.target.value) })}
              />
            </div>
            <div className="row">
              <Check label="charging" checked={chrome.charging} onChange={(charging) => setChrome({ charging })} />
              <Check
                label="battery %"
                checked={chrome.showBatteryPercent}
                onChange={(showBatteryPercent) => setChrome({ showBatteryPercent })}
              />
            </div>
            <div className="row">
              <label className="inline">network</label>
              <Seg
                value={chrome.network}
                options={[
                  { v: "5G", label: "5G" },
                  { v: "LTE", label: "LTE" },
                  { v: "4G", label: "4G" },
                  { v: "wifi", label: "wifi" },
                  { v: "none", label: "none" },
                ]}
                onPick={(network) => setChrome({ network })}
              />
            </div>
            {chrome.network !== "wifi" && chrome.network !== "none" && (
              <div className="row">
                <label className="inline">signal {chrome.signalBars}/4</label>
                <input
                  type="range"
                  min={0}
                  max={4}
                  value={chrome.signalBars}
                  onChange={(e) => setChrome({ signalBars: Number(e.target.value) })}
                />
              </div>
            )}
          </>
        )}
        {state.device === "ios" && (
          <div className="row">
            <Check label="dynamic island" checked={chrome.island} onChange={(island) => setChrome({ island })} />
            <Check
              label="home indicator"
              checked={chrome.homeIndicator}
              onChange={(homeIndicator) => setChrome({ homeIndicator })}
            />
          </div>
        )}
        {state.device === "ipad" && (
          <div className="row">
            <Check
              label="home indicator"
              checked={chrome.homeIndicator}
              onChange={(homeIndicator) => setChrome({ homeIndicator })}
            />
          </div>
        )}
        {state.device === "android" && (
          <>
            <div className="row">
              <label className="inline">nav style</label>
              <Seg
                value={chrome.androidNav}
                options={[
                  { v: "gesture", label: "gesture" },
                  { v: "buttons", label: "3-button" },
                ]}
                onPick={(androidNav) => setChrome({ androidNav })}
              />
            </div>
            <div className="row">
              <Check
                label="punch-hole camera"
                checked={chrome.punchHole}
                onChange={(punchHole) => setChrome({ punchHole })}
              />
            </div>
          </>
        )}
        {isDesktop && (
          <>
            <div className="row">
              <label className="inline">backdrop</label>
              <Seg
                value={chrome.backdrop}
                options={[
                  { v: "transparent", label: "none" },
                  { v: "beige", label: "beige" },
                  { v: "graphite", label: "graphite" },
                  { v: "dusk", label: "dusk" },
                ]}
                onPick={(backdrop) => setChrome({ backdrop })}
              />
            </div>
            <div className="row">
              <Check
                label="window shadow"
                checked={chrome.windowShadow}
                onChange={(windowShadow) => setChrome({ windowShadow })}
              />
            </div>
            {state.device === "windows" && (
              <>
                <div className="row">
                  <Text
                    label="tab title"
                    value={chrome.winTabTitle}
                    onChange={(winTabTitle) => setChrome({ winTabTitle })}
                  />
                </div>
                <div className="row">
                  <Text label="url" value={chrome.winUrl} onChange={(winUrl) => setChrome({ winUrl })} />
                </div>
              </>
            )}
          </>
        )}
      </div>

      <PersonaEditor
        title={`Peer (${state.peer.kind})`}
        persona={state.peer}
        onChange={(peer) => patch((s) => ({ ...s, peer }))}
        showKind
      />
      <PersonaEditor
        title="You (carbon)"
        persona={state.me}
        onChange={(me) => patch((s) => ({ ...s, me }))}
        showKind={false}
      />

      <div className="section">
        <h3>Conversation</h3>
        <div className="row">
          <Check
            label="save contact button"
            checked={state.showSaveContact}
            onChange={(showSaveContact) => patch((s) => ({ ...s, showSaveContact }))}
          />
        </div>
        {state.messages.map((m, i) => (
          <MessageEditor key={m.id} message={m} index={i} count={state.messages.length} patch={patch} />
        ))}
        <div className="row">
          <button
            className="add-btn"
            onClick={() =>
              patch((s) => ({
                ...s,
                messages: [
                  ...s.messages,
                  {
                    id: uid(),
                    mine: s.messages.length % 2 === 0,
                    kind: "text",
                    text: "new message",
                    durationSec: 8,
                    time: "9:41 AM",
                    receipt: "read",
                    transcription: false,
                  },
                ],
              }))
            }
          >
            + add message
          </button>
          <button
            className="add-btn"
            onClick={() =>
              patch((s) => ({
                ...s,
                messages: [
                  ...s.messages,
                  {
                    id: uid(),
                    mine: false,
                    kind: "date",
                    text: "Today",
                    durationSec: 0,
                    time: "",
                    receipt: "none",
                    transcription: false,
                  },
                ],
              }))
            }
          >
            + add date
          </button>
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <Text
            label="composer text (empty = placeholder)"
            value={state.composerText}
            onChange={(composerText) => patch((s) => ({ ...s, composerText }))}
          />
        </div>
      </div>

      <div className="section">
        <h3>Room list</h3>
        <div className="row">
          <Text
            label="search text (empty = placeholder)"
            value={state.searchText}
            onChange={(searchText) => patch((s) => ({ ...s, searchText }))}
          />
        </div>
        <div className="row">
          <Check
            label="team tabs"
            checked={state.showTeamTabs}
            onChange={(showTeamTabs) => patch((s) => ({ ...s, showTeamTabs }))}
          />
          {state.showTeamTabs && (
            <>
              <Text
                label="tabs (comma-sep)"
                value={state.teamTabs}
                onChange={(teamTabs) => patch((s) => ({ ...s, teamTabs }))}
              />
              <Text
                label="active tab"
                value={state.activeTeamTab}
                onChange={(activeTeamTab) => patch((s) => ({ ...s, activeTeamTab }))}
              />
            </>
          )}
        </div>
        {state.rooms.map((r) => (
          <RoomEditor key={r.id} room={r} patch={patch} />
        ))}
        <button
          className="add-btn"
          onClick={() =>
            patch((s) => ({
              ...s,
              rooms: [
                ...s.rooms,
                {
                  id: uid(),
                  name: "New room",
                  preview: "last message preview",
                  time: "1h",
                  unread: 0,
                  kind: "carbon",
                  active: false,
                  voice: false,
                },
              ],
            }))
          }
        >
          + add room
        </button>
      </div>

      <div className="section">
        <button className="ghost-btn" onClick={() => patch(() => defaultState())}>
          reset everything to defaults
        </button>
      </div>
    </div>
  );
}
