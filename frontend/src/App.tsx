import { useMeeting } from "./hooks/useMeeting";
import HomePage from "./pages/HomePage";
import MeetingPage from "./pages/MeetingPage";

export default function App() {
  const { session, loading, error, join, leave, clearError } = useMeeting();
  return session ? (
    <MeetingPage session={session} onLeave={leave} />
  ) : (
    <HomePage loading={loading} error={error} onJoin={join} onDismissError={clearError} />
  );
}
