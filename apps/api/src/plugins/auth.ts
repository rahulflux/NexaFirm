import type { FastifyReply, FastifyRequest } from "fastify";

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch {
    return reply.code(401).send({ error: "UNAUTHORIZED", message: "Sign in to continue." });
  }
}

const writeRoles = new Set(["OWNER", "ADMIN", "PARTNER", "MANAGER"]);

export function requireWriteAccess(request: FastifyRequest, reply: FastifyReply) {
  if (!writeRoles.has(request.user.role)) {
    return reply.code(403).send({ error: "FORBIDDEN", message: "You do not have permission to perform this action." });
  }
}
