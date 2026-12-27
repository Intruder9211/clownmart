import { adminRoute } from "@/backend/admin/auth";
import { categoryInput } from "@/backend/admin/catalog";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async () => prisma.category.findMany({ orderBy: { name: "asc" } }));
export const POST = adminRoute(async (req) => prisma.category.create({ data: categoryInput.parse(await req.json()) }));
