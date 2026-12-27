import { adminRoute } from "@/backend/admin/auth";
import { createProduct } from "@/backend/admin/catalog";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async (req) => {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return prisma.product.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] } : {},
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
});
export const POST = adminRoute(async (req) => createProduct(await req.json()));
