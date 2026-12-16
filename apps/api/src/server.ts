import "dotenv/config";
import Fastify from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";

const app = Fastify({
  logger: true,
  trustProxy: false,
  bodyLimit: 1_048_576,
  requestTimeout: 15_000,
});

await app.register(helmet);
await app.register(cors, {
  origin: process.env.CORS_ORIGIN?.split(",").map((value) => value.trim()) ?? false,
  credentials: true,
});

app.get("/health", async () => ({
  status: "ok",
  service: "nexafirm-api",
  version: "0.1.0",
  timestamp: new Date().toISOString(),
}));

app.setNotFoundHandler(async (_request, reply) => {
  return reply.code(404).send({ error: "NOT_FOUND", message: "Route not found" });
});

app.setErrorHandler((error, _request, reply) => {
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
  process.exit(1);
}