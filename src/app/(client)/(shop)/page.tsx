import type { Metadata } from "next";

export { default } from "@/frontend/client/storefront/Home";
export const dynamic = "force-dynamic";

const title = "Everyday Essentials Online | Home, Fitness & Car Accessories";
const description = "Shop practical everyday essentials online, including home and kitchen organisers, fitness accessories, and useful car and bike accessories. Discover smarter solutions for everyday living.";
export const metadata: Metadata = { title: { absolute: title }, description, openGraph: { title, description, type: "website", siteName: "ClownMart", locale: "en_IN" } };
