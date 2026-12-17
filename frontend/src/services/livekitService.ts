import { MediaDeviceFailure, RoomOptions, VideoPresets } from "livekit-client";

export const roomOptions: RoomOptions = {
  adaptiveStream: true,
  dynacast: true,
  videoCaptureDefaults: { resolution: VideoPresets.h720 },
  publishDefaults: { simulcast: true },
};

export function generateRoomId(): string {
  const part = () => Math.random().toString(36).slice(2, 6);
  return `room-${part()}-${part()}`;
}

export function validateJoin(name: string, room: string): { name?: string; room?: string } {
  const errors: { name?: string; room?: string } = {};
  if (!name.trim()) errors.name = "Enter your name.";
  else if (name.trim().length > 50) errors.name = "Name must be 50 characters or fewer.";
  if (!room.trim()) errors.room = "Enter a room ID, or create a new room.";
  else if (!/^[A-Za-z0-9_-]{1,64}$/.test(room.trim())) errors.room = "Use only letters, numbers, hyphens and underscores.";
  return errors;
}

export function describeMediaFailure(failure: MediaDeviceFailure | undefined, kind?: MediaDeviceKind): string {
  const device = kind === "audioinput" ? "Microphone" : kind === "videoinput" ? "Camera" : "Camera or microphone";
  switch (failure) {
    case MediaDeviceFailure.PermissionDenied:
      return `${device} permission was denied. Click the lock icon in the address bar, allow access, then reload.`;
    case MediaDeviceFailure.NotFound:
      return `${device} not found. Connect a device and try again.`;
    case MediaDeviceFailure.DeviceInUse:
      return `${device} is in use by another application. Close it and try again.`;
    default:
      return `${device} could not be started. You are still in the meeting.`;
  }
}
