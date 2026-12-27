import { z } from "zod";
import { adminRoute, hashPassword } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

const input = z.object({ active: z.boolean(), password: z.string().min(10).max(200) }).partial();

export const PATCH = adminRoute(
  async (req, { admin, params }) => {
    const { active, password } = input.parse(await req.json());
    if (params.id === admin.id && active === false) throw new AppError("You cannot turn off your own login", 409);
    await prisma.adminUser.update({
      where: { id: params.id },
      data: { active, ...(password ? { passwordHash: await hashPassword(password), failedAttempts: 0, lockedUntil: null } : {}) },
    });
  },
  { ownerOnly: true },
);
