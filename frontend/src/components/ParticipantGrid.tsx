import { isTrackReference, useTracks } from "@livekit/components-react";
import { Track } from "livekit-client";
import ParticipantTile from "./ParticipantTile";
import WaitingParticipant from "./WaitingParticipant";

export default function ParticipantGrid() {
  // One entry per participant: their camera track, or a placeholder when the camera is off/not published.
  const tracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]);
  const count = tracks.length;

  return (
    <div className="grid-wrap">
      <div className={`grid n${Math.min(count, 6)}`}>
        {tracks.map((t) => (
          <ParticipantTile
            key={t.participant.identity}
            participant={t.participant}
            trackRef={isTrackReference(t) ? t : undefined}
          />
        ))}
      </div>
      {count < 2 && <WaitingParticipant />}
    </div>
  );
}
