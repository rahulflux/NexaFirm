import "dotenv/config";
import Fastify from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import { ZodError } from "zod";
import { prisma } from "./lib/prisma.js";
import { authRoutes } from "./routes/auth.js";
import { clientRoutes } from "./routes/clients.js";
import { engagementRoutes } from "./routes/engagements.js";

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 bytes. See .env.example.");
}

const app = Fastify({
  logger: true,
  trustProxy: false,
  bodyLimit: 1_048_576,
  requestTimeout: 15_000,
  maxParamLength: 200,
});

await app.register(helmet);
await app.register(cors, {
  origin: process.env.CORS_ORIGIN?.split(",").map((value) => value.trim()).filter(Boolean) ?? false,
  credentials: true,
});
await app.register(rateLimit, { global: true, max: 120, timeWindow: "1 minute" });
await app.register(jwt, { secret: jwtSecret, sign: { expiresIn: "15m" } });

app.get("/health", async () => ({
  status: "ok",
  service: "nexafirm-api",
  version: "0.2.0",
  timestamp: new Date().toISOString(),
}));

await app.register(authRoutes, { prefix: "/api/v1" });
await app.register(clientRoutes, { prefix: "/api/v1" });
await app.register(engagementRoutes, { prefix: "/api/v1" });

app.setNotFoundHandler(async (_request, reply) =>
  reply.code(404).send({ error: "NOT_FOUND", message: "Route not found" }),
);

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof ZodError) {
    return reply.code(400).send({ error: "VALIDATION_ERROR", details: error.flatten() });
  }
  app.log.error(error);
  return reply.code(500).send({
    error: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred",
  });
});

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "127.0.0.1";

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  await prisma.$disconnect();
  process.exit(1);
}

const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
