import express, { type Request, type Response, type NextFunction } from "express";
import { createServer } from "http";
import { registerRoutes } from "../server/routes";

let appPromise: Promise<express.Express> | null = null;

async function createApiApp(): Promise<express.Express> {
  const app = express();
  const httpServer = createServer(app);

  app.use(
    express.json({
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      },
    }),
  );
  app.use(express.urlencoded({ extended: false }));

  await registerRoutes(httpServer, app);

  // Keep API responses JSON-only for unmatched endpoints.
  app.use("/api/{*path}", (_req, res) => {
    res.status(404).json({ message: "API route not found" });
  });

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    if (res.headersSent) return next(err);
    return res.status(status).json({ message });
  });

  return app;
}

async function getApp(): Promise<express.Express> {
  if (!appPromise) appPromise = createApiApp();
  return appPromise;
}

export default async function handler(req: Request, res: Response) {
  const app = await getApp();
  return app(req, res);
}

