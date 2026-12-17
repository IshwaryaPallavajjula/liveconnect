import { Router } from "express";
import { ConfigError, createAccessToken } from "../services/livekitService";

const router = Router();
const ROOM_RE = /^[A-Za-z0-9_-]{1,64}$/;

router.post("/token", async (req, res) => {
  const participantName = typeof req.body?.participantName === "string" ? req.body.participantName.trim() : "";
  const roomName = typeof req.body?.roomName === "string" ? req.body.roomName.trim() : "";

  if (!participantName) return res.status(400).json({ error: "participantName is required." });
  if (participantName.length > 50) return res.status(400).json({ error: "participantName must be 50 characters or fewer." });
  if (!roomName) return res.status(400).json({ error: "roomName is required." });
  if (!ROOM_RE.test(roomName)) {
    return res.status(400).json({ error: "roomName may only contain letters, numbers, hyphens and underscores (max 64)." });
  }

  try {
    res.json(await createAccessToken(participantName, roomName));
  } catch (err) {
    if (err instanceof ConfigError) return res.status(500).json({ error: err.message });
    console.error("Token generation failed:", err);
    res.status(500).json({ error: "Could not generate a meeting token." });
  }
});

export default router;
