import { z } from "zod";
import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";

const view = { email: true, name: true, phone: true } as const;
const input = z.object({ name: z.string().trim().min(2).max(80), phone: z.string().regex(/^[6-9]\d{9}$/) }).partial();

export const GET = customerRoute(async (_req, { customer }) => prisma.customer.findUnique({ where: { id: customer.id }, select: view }));
export const PATCH = customerRoute(async (req, { customer }) =>
  prisma.customer.update({ where: { id: customer.id }, data: input.parse(await req.json()), select: view }),
);
