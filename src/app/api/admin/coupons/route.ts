import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

const input = z
  .object({
    code: z.string().trim().toUpperCase().min(3).max(30),
    percent: z.number().int().min(1).max(90).optional(),
    flat: z.number().positive().optional(),
    minTotal: z.number().nonnegative().default(0),
    usageLimit: z.number().int().positive().default(100),
    expiresAt: z.coerce.date().optional(),
  })
  .refine((c) => !c.percent !== !c.flat, "Give either percent or flat");

export const GET = adminRoute(async () => prisma.coupon.findMany());
export const POST = adminRoute(async (req) => prisma.coupon.create({ data: input.parse(await req.json()) }), { ownerOnly: true });
export const PATCH = adminRoute(
  async (req) => {
    const { code, active } = z.object({ code: z.string(), active: z.boolean() }).parse(await req.json());
    return prisma.coupon.update({ where: { code }, data: { active } });
  },
  { ownerOnly: true },
);
