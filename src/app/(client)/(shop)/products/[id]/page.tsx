import type { Metadata } from "next";
import { getProduct } from "@/backend/client/catalog";
export { default } from "@/frontend/client/storefront/ProductPage";
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return { title: product?.name ?? "Product not found" };
}
