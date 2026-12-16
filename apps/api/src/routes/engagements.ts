import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, requireWriteAccess } from "../plugins/auth.js";

const createSchema = z.object({
  engagementCode: z.string().trim().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/),
  title: z.string().trim().min(3).max(180),
  type: z.enum(["AUDIT", "TAX", "ACCOUNTING", "ADVISORY", "COMPANY_SECRETARIAL", "OTHER"]),
  clientId: z.string().min(1),
  ownerId: z.string().min(1).optional(),
  financialYear: z.string().trim().max(20).optional(),
  startDate: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional(),
  feeNpr: z.coerce.number().nonnegative().max(999999999999).optional(),
  scope: z.string().trim().max(4000).optional(),
});

export async function engagementRoutes(app: FastifyInstance) {
  app.get("/engagements", { preHandler: authenticate }, async (request) => {
    const query = z.object({
      clientId: z.string().optional(),
      status: z.enum(["DRAFT", "PLANNED", "IN_PROGRESS", "IN_REVIEW", "COMPLETED", "ON_HOLD", "CANCELLED"]).optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(20),
    }).parse(request.query);
    const where = { ...(query.clientId ? { clientId: query.clientId } : {}), ...(query.status ? { status: query.status } : {}) };
    const [items, total] = await prisma.$transaction([
      prisma.engagement.findMany({
        where, orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }],
        skip: (query.page - 1) * query.pageSize, take: query.pageSize,
        include: { client: { select: { id: true, clientCode: true, legalName: true } }, owner: { select: { id: true, name: true, email: true } } },
      }),
      prisma.engagement.count({ where }),
    ]);
    return { items, pagination: { page: query.page, pageSize: query.pageSize, total, pages: Math.ceil(total / query.pageSize) } };
  });

  app.post("/engagements", { preHandler: [authenticate, requireWriteAccess] }, async (request, reply) => {
    const parsed = createSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
    const data = parsed.data;
    const client = await prisma.client.findUnique({ where: { id: data.clientId }, select: { id: true, status: true } });
    if (!client || client.status === "ARCHIVED") return reply.code(404).send({ error: "CLIENT_NOT_FOUND", message: "Choose an active client." });
    if (data.ownerId) {
      const owner = await prisma.user.findUnique({ where: { id: data.ownerId }, select: { id: true, isActive: true } });
      if (!owner?.isActive) return reply.code(400).send({ error: "INVALID_OWNER" });
    }
    try {
      const engagement = await prisma.engagement.create({ data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : null,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      } });
      await prisma.auditLog.create({ data: {
        actorId: request.user.sub, clientId: client.id, engagementId: engagement.id,
        action: "ENGAGEMENT_CREATED", entityType: "Engagement", entityId: engagement.id, ipAddress: request.ip,
      } });
      return reply.code(201).send({ engagement });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") return reply.code(409).send({ error: "DUPLICATE_ENGAGEMENT_CODE" });
      throw error;
    }
  });

  app.patch("/engagements/:id/status", { preHandler: [authenticate, requireWriteAccess] }, async (request, reply) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const parsed = z.object({ status: z.enum(["DRAFT", "PLANNED", "IN_PROGRESS", "IN_REVIEW", "COMPLETED", "ON_HOLD", "CANCELLED"]) }).safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
    try {
      const engagement = await prisma.engagement.update({ where: { id }, data: { status: parsed.data.status } });
      await prisma.auditLog.create({ data: {
        actorId: request.user.sub, clientId: engagement.clientId, engagementId: engagement.id,
        action: "ENGAGEMENT_STATUS_CHANGED", entityType: "Engagement", entityId: engagement.id,
        metadata: { status: parsed.data.status }, ipAddress: request.ip,
      } });
      return { engagement };
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2025") return reply.code(404).send({ error: "ENGAGEMENT_NOT_FOUND" });
      throw error;
    }
  });
}
