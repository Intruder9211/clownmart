import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

export const DELETE = customerRoute(async (_req, { customer, params }) => {
  const { count } = await prisma.address.deleteMany({ where: { id: params.id, customerId: customer.id } });
  if (!count) throw new AppError("Not found", 404);
});
