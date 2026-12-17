import { FormEvent, useState } from "react";
import { Camera, Loader2, Mic, Plus } from "lucide-react";
import { generateRoomId, validateJoin } from "../services/livekitService";
import { tokenModeLabel } from "../services/tokenService";

interface Props {
  loading: boolean;
  serverError: string | null;
  onJoin: (name: string, room: string) => void;
  onDismissError: () => void;
}

export default function JoinMeetingForm({ loading, serverError, onJoin, onDismissError }: Props) {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [errors, setErrors] = useState<{ name?: string; room?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onDismissError();
    const v = validateJoin(name, room);
    setErrors(v);
    if (!v.name && !v.room) onJoin(name, room);
  };

  return (
    <form onSubmit={submit} noValidate>
      <label className="field">
        <span>Your name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="User One" maxLength={50} autoComplete="name" />
        {errors.name && <small className="field-error">{errors.name}</small>}
      </label>

      <label className="field">
        <span>Meeting room ID</span>
        <div className="row">
          <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="test-room-101" maxLength={64} />
          <button
            type="button"
            className="btn ghost"
            onClick={() => { setRoom(generateRoomId()); setErrors((p) => ({ ...p, room: undefined })); }}
          >
            <Plus size={16} /> Create New Room
          </button>
        </div>
        {errors.room && <small className="field-error">{errors.room}</small>}
      </label>

      {serverError && <div className="alert" role="alert">{serverError}</div>}

      <button type="submit" className="btn primary wide" disabled={loading}>
        {loading ? <><Loader2 size={16} className="spin" /> Connecting…</> : "Join Meeting"}
      </button>

      <ul className="notes">
        <li><Camera size={15} /><Mic size={15} /> Your browser will ask for camera and microphone access when you join.</li>
        <li>Two participants must enter the same room ID to see and hear each other.</li>
        <li className="muted">Token mode: {tokenModeLabel}</li>
      </ul>
    </form>
  );
}
