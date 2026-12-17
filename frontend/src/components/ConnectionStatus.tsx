import { useConnectionState, useParticipants } from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import { Users } from "lucide-react";

const LABELS: Record<string, [string, string]> = {
  [ConnectionState.Connecting]: ["Connecting", "warn"],
  [ConnectionState.Connected]: ["Connected", "ok"],
  [ConnectionState.Reconnecting]: ["Reconnecting", "warn"],
  [ConnectionState.SignalReconnecting]: ["Reconnecting", "warn"],
  [ConnectionState.Disconnected]: ["Disconnected", "bad"],
};

export function useStatusLabel() {
  return LABELS[useConnectionState()] ?? ["Connecting", "warn"];
}

export default function ConnectionStatus() {
  const [label, tone] = useStatusLabel();
  const count = useParticipants().length;
  return (
    <div className="status-group">
      <span className="chip"><Users size={14} /> {count} {count === 1 ? "participant" : "participants"}</span>
      <span className={`chip tone-${tone}`}><span className="dot" /> {label}</span>
    </div>
  );
}
