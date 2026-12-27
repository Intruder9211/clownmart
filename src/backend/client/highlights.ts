import { prisma } from "../shared/db";

const visible = { active: true, category: { active: true } };

/** Real sales only: cancelled, unpaid and returned orders do not count. */
export async function bestSellers(take = 4) {
  const top = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: { order: { status: { in: ["CONFIRMED", "SHIPPED", "DELIVERED"] } }, product: visible },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take,
  });
  const products = await prisma.product.findMany({
    where: { id: { in: top.map((t) => t.productId) } },
    select: { id: true, name: true, price: true, mrp: true, images: true, stock: true, category: { select: { name: true } } },
  });
  return top.map((t) => {
    const { stock, ...p } = products.find((x) => x.id === t.productId)!;
    return { ...p, price: Number(p.price), mrp: Number(p.mrp), inStock: stock > 0 };
  });
}

/** The latest written reviews, whatever their rating. */
export function latestReviews(take = 3) {
  return prisma.review.findMany({
    where: { comment: { not: "" }, product: visible },
    select: { id: true, rating: true, comment: true, customer: { select: { name: true } }, product: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });
}
