import { AccessToken } from "livekit-server-sdk";
import { randomBytes } from "crypto";

export class ConfigError extends Error {}

export function getLiveKitConfig() {
  const url = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();
  const missing = [
    !url && "LIVEKIT_URL",
    !apiKey && "LIVEKIT_API_KEY",
    !apiSecret && "LIVEKIT_API_SECRET",
  ].filter(Boolean);
  if (missing.length || !url || !apiKey || !apiSecret) {
    throw new ConfigError(`Server is missing LiveKit configuration: ${missing.join(", ")}. Fill in backend/.env.`);
  }
  return { url, apiKey, apiSecret };
}

/** Readable, unique identity: "user-one-3f9a1c". Display name stays as typed. */
export function makeIdentity(participantName: string): string {
  const slug = participantName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "guest";
  return `${slug}-${randomBytes(3).toString("hex")}`;
}

export async function createAccessToken(participantName: string, roomName: string) {
  const { url, apiKey, apiSecret } = getLiveKitConfig();
  const token = new AccessToken(apiKey, apiSecret, {
    identity: makeIdentity(participantName),
    name: participantName,
    ttl: "2h",
  });
  token.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });
  return { accessToken: await token.toJwt(), serverUrl: url };
}
