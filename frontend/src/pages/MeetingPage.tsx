import MeetingRoom from "../components/MeetingRoom";
import type { Session } from "../hooks/useMeeting";

export default function MeetingPage({ session, onLeave }: { session: Session; onLeave: (msg?: string) => void }) {
  return <MeetingRoom session={session} onLeave={onLeave} />;
}
