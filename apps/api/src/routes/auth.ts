import type { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../plugins/auth.js";

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/login", {
    config: { rateLimit: { max: 8, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });

    const email = parsed.data.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return reply.code(401).send({ error: "INVALID_CREDENTIALS", message: "Email or password is incorrect." });
    }

    const accessToken = app.jwt.sign(
      { sub: user.id, role: user.role, email: user.email },
      { expiresIn: "15m" },
    );
    const refreshToken = app.jwt.sign(
      { sub: user.id, role: user.role, email: user.email, tokenType: "refresh" },
      { expiresIn: "7d" },
    );
    return {
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  });

  app.post("/auth/refresh", async (request, reply) => {
    const parsed = z.object({ refreshToken: z.string().min(20) }).safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "VALIDATION_ERROR" });
    try {
      const payload = app.jwt.verify<{ sub: string; tokenType?: string }>(parsed.data.refreshToken);
      if (payload.tokenType !== "refresh") return reply.code(401).send({ error: "INVALID_REFRESH_TOKEN" });
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user?.isActive) return reply.code(401).send({ error: "UNAUTHORIZED" });
      const accessToken = app.jwt.sign({ sub: user.id, role: user.role, email: user.email }, { expiresIn: "15m" });
      const refreshToken = app.jwt.sign({ sub: user.id, role: user.role, email: user.email, tokenType: "refresh" }, { expiresIn: "7d" });
      return { accessToken, refreshToken };
    } catch {
      return reply.code(401).send({ error: "INVALID_REFRESH_TOKEN" });
    }
  });

  app.get("/auth/me", { preHandler: authenticate }, async (request, reply) => {
    const user = await prisma.user.findUnique({
      where: { id: request.user.sub },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    if (!user?.isActive) return reply.code(401).send({ error: "UNAUTHORIZED" });
    return { user };
  });
}
