import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import tokenRouter from "./routes/token";

export function createApp() {
  const app = express();
  const origins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim());
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", tokenRouter);

  app.use((_req, res) => res.status(404).json({ error: "Not found." }));
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });
  return app;
}
