export interface TokenResult {
  accessToken: string;
  serverUrl: string;
}

const MODE = (import.meta.env.VITE_TOKEN_MODE as string | undefined) || "backend";
const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5000").replace(/\/$/, "");
const SANDBOX_ID = (import.meta.env.VITE_SANDBOX_ID as string | undefined)?.trim();

export const tokenModeLabel = MODE === "sandbox" ? "Development token server" : "Secure backend token";

async function post(url: string, body: unknown, headers: Record<string, string> = {}) {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      MODE === "sandbox"
        ? "Could not reach the LiveKit sandbox token server. Check your internet connection."
        : `Could not reach the backend at ${API_URL}. Make sure it is running (npm run dev in /backend).`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Token request failed (HTTP ${res.status}).`);
  return data;
}

export async function fetchToken(participantName: string, roomName: string): Promise<TokenResult> {
  if (MODE === "sandbox") {
    if (!SANDBOX_ID) throw new Error("VITE_SANDBOX_ID is not set. Add it to frontend/.env or switch VITE_TOKEN_MODE to backend.");
    const d = await post(
      "https://cloud-api.livekit.io/api/sandbox/connection-details",
      { roomName, participantName },
      { "X-Sandbox-ID": SANDBOX_ID }
    );
    if (!d.participantToken || !d.serverUrl) throw new Error("Sandbox token server returned an unexpected response.");
    return { accessToken: d.participantToken, serverUrl: d.serverUrl };
  }
  const d = await post(`${API_URL}/api/token`, { participantName, roomName });
  if (!d.accessToken || !d.serverUrl) throw new Error("Backend returned an invalid token response.");
  return { accessToken: d.accessToken, serverUrl: d.serverUrl };
}
