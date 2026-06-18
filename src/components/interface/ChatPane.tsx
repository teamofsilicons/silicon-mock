// The conversation — header, message timeline, composer. `mobile` adds the
// back chevron; inside the split it fills the right pane.

import { useLayoutEffect, useRef } from "react";

import type { Message, MockState } from "../../store";
import {
  ArrowUpIcon,
  Avatar,
  CheckIcon,
  ChevronLeft,
  DoubleCheckIcon,
  formatDuration,
  MicIcon,
  PaperclipIcon,
  PersonPlusIcon,
  PlayIcon,
  SearchIcon,
  Waveform,
} from "./bits";

function Receipt({ message }: { message: Message }) {
  if (!message.mine || message.receipt === "none") return null;
  return message.receipt === "read" ? (
    <DoubleCheckIcon size={11} color="var(--muted-foreground)" />
  ) : (
    <CheckIcon size={11} color="var(--muted-foreground)" />
  );
}

function MessageRow({ message }: { message: Message }) {
  // A day band: a centered date divider in the timeline, no bubble or meta.
  if (message.kind === "date") {
    return <div className="day-band">{message.text}</div>;
  }
  return (
    <div className={`msg-row ${message.mine ? "mine" : "theirs"}`}>
      {message.kind === "voice" ? (
        <div className="voice-bubble">
          <div className="voice-top">
            <span className="voice-play">
              <PlayIcon size={15} color="var(--terminal-fg)" />
            </span>
            <Waveform seed={message.id} />
            <span className="voice-dur">{formatDuration(message.durationSec)}</span>
          </div>
          {message.transcription && <div className="voice-link">view transcription</div>}
        </div>
      ) : (
        <div className={`bubble ${message.mine ? "sent" : "received"}`}>{message.text}</div>
      )}
      <div className="msg-meta">
        <span>{message.time}</span>
        <Receipt message={message} />
      </div>
    </div>
  );
}

export function ChatPane({ state, mobile }: { state: MockState; mobile: boolean }) {
  const typed = state.composerText.trim();
  const msgsRef = useRef<HTMLDivElement>(null);

  // Open on the newest message (resting above the composer) and re-anchor when
  // the thread changes — but leave the user's manual scroll alone, so they can
  // page up through a long conversation and export each screenful.
  useLayoutEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.messages, state.device, state.phoneScreen]);

  return (
    <div className={mobile ? "iface" : "chat-pane"}>
      <div className="ch-header">
        {mobile && <ChevronLeft size={18} />}
        <Avatar model={state.peer.avatar} size={34} />
        <div className="ch-names">
          <div className="ch-name">{state.peer.name}</div>
          <div className="ch-handle">@{state.peer.handle}</div>
        </div>
        <span className="spacer" />
        {state.showSaveContact && (
          <span className="save-contact">
            <PersonPlusIcon size={14} />
            Save Contact
          </span>
        )}
        <SearchIcon size={16} />
      </div>
      <div className="hairline-divider" />
      <div className="msgs" ref={msgsRef}>
        <div className="msgs-track">
          {state.messages.map((m) => (
            <MessageRow key={m.id} message={m} />
          ))}
        </div>
      </div>
      <div className="composer">
        <PaperclipIcon size={20} color="var(--muted-foreground)" />
        {typed ? (
          <span className="typed">
            {state.composerText}
            <span className="caret" />
          </span>
        ) : (
          <span className="placeholder">message…</span>
        )}
        {typed ? (
          <span className="send-btn">
            <ArrowUpIcon size={17} />
          </span>
        ) : (
          <MicIcon size={20} color="var(--muted-foreground)" />
        )}
      </div>
    </div>
  );
}
