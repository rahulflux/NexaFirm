import type { FastifyReply, FastifyRequest } from "fastify";

export async function authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    reply.code(401).send({ error: "UNAUTHORIZED", message: "Sign in to continue." });
  }
}

const writeRoles = new Set(["OWNER", "ADMIN", "PARTNER", "MANAGER"]);

export async function requireWriteAccess(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!writeRoles.has(request.user.role)) {
    reply.code(403).send({ error: "FORBIDDEN", message: "You do not have permission to perform this action." });
  }
}
