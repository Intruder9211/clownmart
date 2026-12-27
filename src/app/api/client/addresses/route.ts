import { z } from "zod";
import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

const text = z.string().trim().min(2).max(200);
const input = z.object({
  name: text, line: text, city: text, state: text,
  phone: z.string().regex(/^[6-9]\d{9}$/),
  pincode: z.string().regex(/^[1-9]\d{5}$/),
});

export const GET = customerRoute(async (_req, { customer }) => prisma.address.findMany({ where: { customerId: customer.id } }));
export const POST = customerRoute(async (req, { customer }) => {
  const data = input.parse(await req.json());
  if ((await prisma.address.count({ where: { customerId: customer.id } })) >= 10) throw new AppError("Address limit reached", 409);
  return prisma.address.create({ data: { ...data, customerId: customer.id } });
});
