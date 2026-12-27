import { products } from "@/data/products";
import { prisma } from "../shared/db";

/** The central product list joined with live price and stock. No database row means no price yet. */
export async function shelf() {
  const rows = await prisma.product.findMany({
    where: { sku: { in: products.map((p) => p.sku) }, active: true },
    select: { id: true, sku: true, price: true, mrp: true, stock: true, images: true },
  });
  const names = { "home-kitchen": "Home & Kitchen", fitness: "Fitness Accessories", "car-bike": "Car & Bike Accessories" };
  return products.map((p) => {
    const row = rows.find((r) => r.sku === p.sku);
    return {
      id: row?.id ?? p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      category: { name: names[p.category], slug: p.category },
      images: row?.images.length ? row.images : [p.image],
      price: row ? Number(row.price) : null,
      mrp: row ? Number(row.mrp) : null,
      inStock: !!row && row.stock > 0,
    };
  });
}
