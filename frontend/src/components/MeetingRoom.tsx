import { useCallback, useEffect, useState } from "react";
import { LiveKitRoom, RoomAudioRenderer, useRoomContext } from "@livekit/components-react";
import { DisconnectReason, MediaDeviceFailure, RoomEvent } from "livekit-client";
import type { Session } from "../hooks/useMeeting";
import { describeMediaFailure, roomOptions } from "../services/livekitService";
import ParticipantGrid from "./ParticipantGrid";
import MeetingControls from "./MeetingControls";
import ConnectionStatus from "./ConnectionStatus";

interface Props {
  session: Session;
  onLeave: (message?: string) => void;
}

interface Toast { id: number; text: string }

export default function MeetingRoom({ session, onLeave }: Props) {
  const [mediaError, setMediaError] = useState<string | null>(null);

  return (
    <LiveKitRoom
      className="meeting"
      token={session.accessToken}
      serverUrl={session.serverUrl}
      connect
      audio
      video
      options={roomOptions}
      onDisconnected={(reason) => {
        if (reason === DisconnectReason.CLIENT_INITIATED) return;
        onLeave(
          reason === DisconnectReason.PARTICIPANT_REMOVED || reason === DisconnectReason.ROOM_DELETED
            ? "You were removed from the meeting."
            : "You were disconnected from the meeting. Check your network and join again."
        );
      }}
      onError={(err) => onLeave(`Could not connect to the room: ${err.message}. Check your LiveKit URL and credentials.`)}
      onMediaDeviceFailure={(failure?: MediaDeviceFailure, kind?: MediaDeviceKind) => setMediaError(describeMediaFailure(failure, kind))}
    >
      <RoomView session={session} onLeave={onLeave} mediaError={mediaError} dismissMediaError={() => setMediaError(null)} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function RoomView({ session, onLeave, mediaError, dismissMediaError }: Props & { mediaError: string | null; dismissMediaError: () => void }) {
  const room = useRoomContext();
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  useEffect(() => {
    const joined = (p: { name?: string; identity: string }) => pushToast(`${p.name || p.identity} joined`);
    const left = (p: { name?: string; identity: string }) => pushToast(`${p.name || p.identity} left`);
    room.on(RoomEvent.ParticipantConnected, joined);
    room.on(RoomEvent.ParticipantDisconnected, left);
    return () => {
      room.off(RoomEvent.ParticipantConnected, joined);
      room.off(RoomEvent.ParticipantDisconnected, left);
    };
  }, [room, pushToast]);

  return (
    <>
      <header className="meeting-header">
        <div>
          <strong>{session.roomName}</strong>
          <span className="muted"> · You are {session.participantName}</span>
        </div>
        <ConnectionStatus />
      </header>

      {mediaError && (
        <div className="alert banner" role="alert">
          {mediaError} <button className="link" onClick={dismissMediaError}>Dismiss</button>
        </div>
      )}

      <ParticipantGrid />

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
      </div>

      <MeetingControls roomName={session.roomName} onLeave={() => onLeave()} onError={pushToast} />
    </>
  );
}
