import "dotenv/config";
import { createApp } from "./app";
import { getLiveKitConfig } from "./services/livekitService";

const port = Number(process.env.PORT) || 5000;
createApp().listen(port, () => {
  console.log(`LiveConnect backend listening on http://localhost:${port}`);
  try {
    getLiveKitConfig();
    console.log("LiveKit credentials found.");
  } catch (e) {
    console.warn(`WARNING: ${(e as Error).message}`);
  }
});
