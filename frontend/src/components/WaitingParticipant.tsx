import { Loader2 } from "lucide-react";

export default function WaitingParticipant() {
  return (
    <div className="waiting">
      <Loader2 size={16} className="spin" />
      <span>Waiting for others to join. Share the room ID using Copy Meeting ID.</span>
    </div>
  );
}
