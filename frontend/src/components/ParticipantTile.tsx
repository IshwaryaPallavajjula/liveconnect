import { TrackReference, useIsMuted, useIsSpeaking, VideoTrack } from "@livekit/components-react";
import { Participant, Track } from "livekit-client";
import { MicOff } from "lucide-react";

interface Props {
  participant: Participant;
  trackRef?: TrackReference;
}

export default function ParticipantTile({ participant, trackRef }: Props) {
  const speaking = useIsSpeaking(participant);
  const micMuted = useIsMuted({ participant, source: Track.Source.Microphone });
  const name = participant.name || participant.identity;
  const showVideo = trackRef && !trackRef.publication.isMuted;

  return (
    <div className={`tile ${speaking ? "speaking" : ""}`}>
      {showVideo ? (
        <VideoTrack trackRef={trackRef} className={participant.isLocal ? "mirror" : ""} />
      ) : (
        <div className="avatar" aria-label={`${name}, camera off`}>{name.trim().charAt(0).toUpperCase()}</div>
      )}
      <div className="tile-label">
        {micMuted && <MicOff size={14} />}
        <span>{name}{participant.isLocal ? " (You)" : ""}</span>
      </div>
    </div>
  );
}
