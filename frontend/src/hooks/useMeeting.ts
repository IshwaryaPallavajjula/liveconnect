import { useCallback, useState } from "react";
import { fetchToken } from "../services/tokenService";

export interface Session {
  accessToken: string;
  serverUrl: string;
  roomName: string;
  participantName: string;
}

export function useMeeting() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const join = useCallback(async (participantName: string, roomName: string) => {
    setLoading(true);
    setError(null);
    try {
      const { accessToken, serverUrl } = await fetchToken(participantName.trim(), roomName.trim());
      setSession({ accessToken, serverUrl, participantName: participantName.trim(), roomName: roomName.trim() });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const leave = useCallback((message?: string) => {
    setSession(null);
    setError(message ?? null);
  }, []);

  return { session, loading, error, join, leave, clearError: () => setError(null) };
}
