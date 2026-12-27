import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { createOrder } from "@/backend/admin/orders";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async (req) => {
  const params = new URL(req.url).searchParams;
  const channel = z.enum(["WEBSITE", "AMAZON", "FLIPKART", "MEESHO"]).optional().parse(params.get("channel") ?? undefined);
  return prisma.order.findMany({ where: { channel }, include: { items: true, customer: true }, orderBy: { createdAt: "desc" }, take: 100 });
});
export const POST = adminRoute(async (req) => createOrder(await req.json()));
