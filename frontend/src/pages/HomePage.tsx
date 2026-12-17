import { Video } from "lucide-react";
import JoinMeetingForm from "../components/JoinMeetingForm";

interface Props {
  loading: boolean;
  error: string | null;
  onJoin: (name: string, room: string) => void;
  onDismissError: () => void;
}

export default function HomePage({ loading, error, onJoin, onDismissError }: Props) {
  return (
    <main className="home">
      <div className="brand">
        <span className="brand-mark"><Video size={20} /></span>
        <span>LiveConnect</span>
      </div>
      <section className="home-card">
        <h1>Real-Time Video Meeting</h1>
        <p className="subtitle">Test LiveKit and WebRTC audio/video connectivity</p>
        <JoinMeetingForm loading={loading} serverError={error} onJoin={onJoin} onDismissError={onDismissError} />
      </section>
    </main>
  );
}
