import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, requireWriteAccess } from "../plugins/auth.js";

const clientInput = z.object({
  clientCode: z.string().trim().min(2).max(24).regex(/^[A-Za-z0-9_-]+$/),
  legalName: z.string().trim().min(2).max(180),
  panNumber: z.string().trim().regex(/^\d{9}$/).optional().or(z.literal("")),
  email: z.string().email().max(254).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
  industry: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export async function clientRoutes(app: FastifyInstance) {
  app.get("/clients", { preHandler: authenticate }, async (request) => {
    const query = z.object({
      search: z.string().trim().max(100).optional(),
      status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(20),
    }).parse(request.query);
    const where = {
      ...(query.status ? { status: query.status } : { status: { not: "ARCHIVED" as const } }),
      ...(query.search ? { OR: [
        { legalName: { contains: query.search, mode: "insensitive" as const } },
        { clientCode: { contains: query.search, mode: "insensitive" as const } },
        { panNumber: { contains: query.search } },
      ] } : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.client.findMany({
        where, orderBy: { legalName: "asc" },
        skip: (query.page - 1) * query.pageSize, take: query.pageSize,
        select: { id: true, clientCode: true, legalName: true, panNumber: true, email: true, phone: true, industry: true, status: true, createdAt: true, updatedAt: true },
      }),
      prisma.client.count({ where }),
    ]);
    return { items, pagination: { page: query.page, pageSize: query.pageSize, total, pages: Math.ceil(total / query.pageSize) } };
  });

  app.post("/clients", { preHandler: [authenticate, requireWriteAccess] }, async (request, reply) => {
    const parsed = clientInput.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
    try {
      const data = parsed.data;
      const client = await prisma.client.create({
        data: { ...data, panNumber: data.panNumber || null, email: data.email || null },
      });
      await prisma.auditLog.create({ data: {
        actorId: request.user.sub, clientId: client.id, action: "CLIENT_CREATED",
        entityType: "Client", entityId: client.id, ipAddress: request.ip,
      } });
      return reply.code(201).send({ client });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
        return reply.code(409).send({ error: "DUPLICATE_CLIENT", message: "Client code or PAN is already registered." });
      }
      throw error;
    }
  });

  app.get("/clients/:id", { preHandler: authenticate }, async (request, reply) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const client = await prisma.client.findUnique({
      where: { id },
      include: { engagements: { orderBy: { updatedAt: "desc" }, take: 20, select: { id: true, engagementCode: true, title: true, type: true, status: true, dueDate: true } } },
    });
    if (!client) return reply.code(404).send({ error: "CLIENT_NOT_FOUND" });
    return { client };
  });

  app.patch("/clients/:id", { preHandler: [authenticate, requireWriteAccess] }, async (request, reply) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const parsed = clientInput.partial().omit({ clientCode: true }).safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
    try {
      const client = await prisma.client.update({ where: { id }, data: {
        ...parsed.data,
        ...(parsed.data.panNumber !== undefined ? { panNumber: parsed.data.panNumber || null } : {}),
        ...(parsed.data.email !== undefined ? { email: parsed.data.email || null } : {}),
      } });
      await prisma.auditLog.create({ data: {
        actorId: request.user.sub, clientId: client.id, action: "CLIENT_UPDATED",
        entityType: "Client", entityId: client.id, ipAddress: request.ip,
      } });
      return { client };
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2025") return reply.code(404).send({ error: "CLIENT_NOT_FOUND" });
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") return reply.code(409).send({ error: "DUPLICATE_CLIENT" });
      throw error;
    }
  });

  app.post("/clients/:id/archive", { preHandler: [authenticate, requireWriteAccess] }, async (request, reply) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    try {
      const client = await prisma.client.update({ where: { id }, data: { status: "ARCHIVED" } });
      await prisma.auditLog.create({ data: {
        actorId: request.user.sub, clientId: client.id, action: "CLIENT_ARCHIVED",
        entityType: "Client", entityId: client.id, ipAddress: request.ip,
      } });
      return { client };
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2025") return reply.code(404).send({ error: "CLIENT_NOT_FOUND" });
      throw error;
    }
  });
}
