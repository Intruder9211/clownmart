import { z } from "zod";
import { adminRoute, hashPassword } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

const input = z.object({ email: z.email(), name: z.string().min(2), password: z.string().min(10), role: z.enum(["OWNER", "STAFF"]) });
const safe = { id: true, email: true, name: true, role: true, active: true } as const;

export const GET = adminRoute(async () => prisma.adminUser.findMany({ select: safe }), { ownerOnly: true });

export const POST = adminRoute(
  async (req) => {
    const { password, email, ...data } = input.parse(await req.json());
    return prisma.adminUser.create({
      data: { ...data, email: email.toLowerCase(), passwordHash: await hashPassword(password) },
      select: safe,
    });
  },
  { ownerOnly: true },
);
