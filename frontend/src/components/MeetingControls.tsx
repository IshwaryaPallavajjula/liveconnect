import { useState } from "react";
import { useLocalParticipant, useRoomContext } from "@livekit/components-react";
import { Check, Copy, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { describeMediaFailure } from "../services/livekitService";
import { MediaDeviceFailure } from "livekit-client";

interface Props {
  roomName: string;
  onLeave: () => void;
  onError: (msg: string) => void;
}

export default function MeetingControls({ roomName, onLeave, onError }: Props) {
  const room = useRoomContext();
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } = useLocalParticipant();
  const [copied, setCopied] = useState(false);

  const toggle = async (kind: "mic" | "cam") => {
    try {
      if (kind === "mic") await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
      else await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch (e) {
      onError(describeMediaFailure(MediaDeviceFailure.getFailure(e), kind === "mic" ? "audioinput" : "videoinput"));
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(roomName);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onError("Could not copy automatically. Copy the room ID from the header instead.");
    }
  };

  const leave = async () => {
    // Stop local tracks, then disconnect.
    await localParticipant.setMicrophoneEnabled(false).catch(() => undefined);
    await localParticipant.setCameraEnabled(false).catch(() => undefined);
    await room.disconnect();
    onLeave();
  };

  return (
    <footer className="controls">
      <button className={`ctl ${isMicrophoneEnabled ? "" : "off"}`} onClick={() => toggle("mic")} aria-pressed={!isMicrophoneEnabled}>
        {isMicrophoneEnabled ? <Mic size={20} /> : <MicOff size={20} />}
        <span>{isMicrophoneEnabled ? "Mute" : "Unmute"}</span>
      </button>
      <button className={`ctl ${isCameraEnabled ? "" : "off"}`} onClick={() => toggle("cam")} aria-pressed={!isCameraEnabled}>
        {isCameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}
        <span>{isCameraEnabled ? "Camera off" : "Camera on"}</span>
      </button>
      <button className="ctl" onClick={copy}>
        {copied ? <Check size={20} /> : <Copy size={20} />}
        <span>{copied ? "Copied" : "Copy Meeting ID"}</span>
      </button>
      <button className="ctl leave" onClick={leave}>
        <PhoneOff size={20} />
        <span>Leave</span>
      </button>
    </footer>
  );
}
