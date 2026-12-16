import "@fastify/jwt";
import "fastify";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { sub: string; role: "OWNER" | "ADMIN" | "PARTNER" | "MANAGER" | "STAFF" | "VIEWER"; email: string; tokenType?: "refresh" };
    user: { sub: string; role: "OWNER" | "ADMIN" | "PARTNER" | "MANAGER" | "STAFF" | "VIEWER"; email: string };
  }
}
