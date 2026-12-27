import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async () => {
  const live = { status: { notIn: ["CANCELLED" as const, "RETURNED" as const] } };
  const [products, orders, sales, byChannel, items, stock] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.order.count({ where: live }),
    prisma.order.aggregate({ where: live, _sum: { total: true } }),
    prisma.order.groupBy({ by: ["channel"], where: live, _count: true, _sum: { total: true } }),
    prisma.orderItem.findMany({ where: { order: live }, select: { price: true, costPrice: true, quantity: true } }),
    prisma.product.findMany({ where: { active: true }, select: { sku: true, name: true, stock: true, safetyStock: true } }),
  ]);
  const since = new Date(Date.now() - 13 * 86_400_000);
  since.setHours(0, 0, 0, 0);
  const recentOrders = await prisma.order.findMany({ where: { ...live, createdAt: { gte: since } }, select: { total: true, createdAt: true } });
  const daily = Array.from({ length: 14 }, (_, n) => {
    const day = new Date(since);
    day.setDate(day.getDate() + n);
    const total = recentOrders.filter((o) => o.createdAt.toDateString() === day.toDateString()).reduce((a, o) => a + Number(o.total), 0);
    return { label: day.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), total };
  });
  // gross profit only: marketplace fees, shipping and ads are not included yet
  const grossProfit = items.reduce((sum, i) => sum + (Number(i.price) - Number(i.costPrice)) * i.quantity, 0);
  return { daily, products, orders, sales: sales._sum.total ?? 0, grossProfit, byChannel, lowStock: stock.filter((p) => p.stock <= p.safetyStock) };
});
