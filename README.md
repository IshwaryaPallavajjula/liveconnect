# LiveConnect — LiveKit WebRTC Meeting Test

A standalone proof of concept for the StartupOS AI final-year project. Two or more people join the same room from a website and talk over **real** live audio and video using LiveKit Cloud (WebRTC). No mock data, no fake participants.

## Architecture

```
Browser (React) --POST /api/token--> Express backend --signs JWT with API secret--> returns {accessToken, serverUrl}
Browser (React) --WebRTC via LiveKit Cloud (wss)--> other participants
```

The API secret lives only in `backend/.env`. The browser only ever receives a short-lived (2 h) access token.

## Tech stack
Frontend: React 18, TypeScript, Vite, CSS, `@livekit/components-react`, `livekit-client`, `lucide-react`.
Backend: Node.js, Express, TypeScript, `livekit-server-sdk`.

## Prerequisites
- Node.js 18 or newer (20 LTS recommended). Check: `node -v`
- A free LiveKit Cloud account
- Chrome, Edge or Firefox with a camera and microphone

## Folder structure
```
liveconnect/
  backend/   src/{app.ts, server.ts, routes/token.ts, services/livekitService.ts}, .env.example
  frontend/  src/{components, pages, services, hooks, App.tsx, main.tsx, App.css}, .env.example
```

## LiveKit Cloud setup
1. Sign up at https://cloud.livekit.io and create a project.
2. Open **Settings** for the project. Copy the **WebSocket URL** (looks like `wss://your-project-abc123.livekit.cloud`). This is `LIVEKIT_URL`.
3. Open **Settings > Keys** (API keys) and create a key. Copy the **API Key** and **API Secret**. The secret is shown only once.

## Install (Windows PowerShell)
```powershell
cd liveconnect\backend
npm install
Copy-Item .env.example .env

cd ..\frontend
npm install
Copy-Item .env.example .env
```

## Configure
Edit `backend\.env`:
```
LIVEKIT_URL=wss://your-project-abc123.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
```
`frontend\.env` can stay as copied (`VITE_TOKEN_MODE=backend`).

## Run
Terminal 1 (backend):
```powershell
cd liveconnect\backend
npm run dev
```
You should see `LiveKit credentials found.` Verify with `Invoke-RestMethod http://localhost:5000/api/health`.

Terminal 2 (frontend):
```powershell
cd liveconnect\frontend
npm run dev
```
Open http://localhost:5173. Production build: `npm run build`.

## Token modes
- **backend** (default, main architecture): the Express server signs tokens with your key and secret.
- **sandbox** (development only): set `VITE_TOKEN_MODE=sandbox` and `VITE_SANDBOX_ID` (from LiveKit Cloud > Sandbox > Token Server). Use it only to test without the backend. Never use it in production. The mode is shown on the join page.

## Test with two browsers
1. Open http://localhost:5173 in Chrome. Name: `User One`, room: `test-room-101`. Join and allow camera/microphone.
2. Open the same URL in Edge, Firefox, or a Chrome Incognito window. Name: `User Two`, room: `test-room-101`. Join.
3. Each side should see the other's live video and hear audio (use headphones to avoid echo, or mute one side).
4. Try Mute/Unmute, Camera on/off (the other side shows an initial avatar and a muted-mic icon), Copy Meeting ID, and Leave (the other side sees a "left" notice and the participant count drops).

## Test with two computers
Both computers can use the LiveKit-hosted media, but they must reach your frontend and backend.
1. Find the host computer's IP: `ipconfig` (IPv4 address, e.g. 192.168.1.20).
2. In `frontend\.env` set `VITE_API_URL=http://192.168.1.20:5000`; in `backend\.env` set `FRONTEND_ORIGIN=http://localhost:5173,http://192.168.1.20:5173`.
3. Start the frontend with `npm run dev -- --host`.
4. Allow ports 5000 and 5173 in Windows Firewall.
5. Important: browsers allow camera/microphone only on `localhost` or HTTPS. Opening `http://192.168.1.20:5173` from the second computer will block the camera. Use an HTTPS tunnel (for example `npx localtunnel --port 5173` plus one for port 5000, updating `VITE_API_URL`), or deploy both apps over HTTPS.

## Common errors
| Message | Fix |
|---|---|
| Could not reach the backend | Start the backend; check `VITE_API_URL` and the port. |
| Server is missing LiveKit configuration | Fill `backend\.env` and restart the backend. |
| Could not connect to the room | Wrong `LIVEKIT_URL`, or key/secret from a different project. |
| CORS error in the console | Add the frontend origin to `FRONTEND_ORIGIN` and restart the backend. |
| Room ID rejected | Use letters, numbers, `-` and `_` only. |
| Disconnected from the meeting | Network dropped; join again. |

## Camera and microphone troubleshooting
- Click the lock icon in the address bar, set Camera and Microphone to Allow, then reload.
- Close Zoom, Teams, or other apps using the camera ("in use" error).
- Windows: Settings > Privacy & security > Camera/Microphone, allow desktop apps.
- Pick the right device in the browser's site settings if you have several.

## LiveKit and WebRTC in short
WebRTC is the browser technology for real-time audio/video. LiveKit is a WebRTC media server (SFU): each participant publishes once to LiveKit, and LiveKit forwards streams to everyone else. This scales better than every browser connecting to every other browser. Your backend only issues access tokens; media never passes through it.

## Limitations
- No chat, screen share, recording, or device picker.
- Rooms are created on first join; anyone with a room ID can join (no authentication).
- Tiles use a simple grid, tuned for 2 to 6 participants.
- Two computers on different machines need HTTPS (see above).
- Tokens expire after 2 hours.
