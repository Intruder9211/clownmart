import { createOrder, updateOrder } from "../../admin/orders";
import { prisma } from "../db";
import * as amazon from "../integrations/amazon";
import * as flipkart from "../integrations/flipkart";
import { configured, env } from "../integrations/http";
import type { MarketOrder } from "../integrations/types";
import { changeStock } from "./stock";
import { alertOwner } from "../alerts";

/** Unpaid online orders release their stock after 30 minutes. */
async function releaseUnpaid() {
  const old = await prisma.order.findMany({
    where: { status: "PENDING", paymentMethod: "PREPAID", paymentStatus: "PENDING", createdAt: { lt: new Date(Date.now() - 30 * 60_000) } },
    include: { items: true },
  });
  for (const order of old) {
    await prisma.$transaction(async (tx) => {
      const moved = await tx.order.updateMany({ where: { id: order.id, status: "PENDING", paymentStatus: "PENDING" }, data: { status: "CANCELLED" } });
      if (!moved.count) return;
      for (const i of order.items) await changeStock(tx, { productId: i.productId, change: i.quantity, reason: "CANCEL", channel: order.channel });
    });
  }
  return old.length;
}

async function importOrders(channel: "AMAZON" | "FLIPKART", orders: MarketOrder[], start: Date) {
  const errors: string[] = [];
  let added = 0;
  for (const order of orders) {
    try {
      const existing = await prisma.order.findUnique({ where: { channel_externalId: { channel, externalId: order.externalId } } });
      if (existing) {
        if (order.cancelled && ["PENDING", "CONFIRMED"].includes(existing.status)) await updateOrder(existing.id, { status: "CANCELLED" });
        continue;
      }
      // orders older than SYNC_START_DATE are already reflected in the opening stock
      if (order.cancelled || (order.createdAt && new Date(order.createdAt) < start)) continue;
      const products = await prisma.product.findMany({ where: { sku: { in: order.items.map((i) => i.sku) } } });
      const items = order.items.map((i) => {
        const product = products.find((p) => p.sku === i.sku);
        if (!product) throw new Error(`unknown SKU ${i.sku}`);
        return { productId: product.id, quantity: i.quantity };
      });
      await createOrder({ channel, externalId: order.externalId, paymentMethod: "MARKETPLACE", items });
      added++;
    } catch (e) {
      // e.g. sold on the marketplace but no stock left here: the owner has to act
      errors.push(`${channel} ${order.externalId}: ${e instanceof Error ? e.message : "failed"}`);
    }
  }
  return { added, errors };
}

/** Pull marketplace sales, then send the new central stock back. Meesho is updated by hand. */
export async function runSync() {
  const result: Record<string, unknown> = { releasedUnpaid: await releaseUnpaid() };
  const channels = [
    { name: "AMAZON" as const, api: amazon, keys: ["AMAZON_REFRESH_TOKEN", "AMAZON_LWA_CLIENT_ID", "AMAZON_LWA_CLIENT_SECRET", "AMAZON_SELLER_ID", "AMAZON_MARKETPLACE_ID"] },
    { name: "FLIPKART" as const, api: flipkart, keys: ["FLIPKART_APP_ID", "FLIPKART_APP_SECRET"] },
  ].filter((c) => configured(...c.keys));
  if (!channels.length) return { ...result, marketplaces: "no keys yet" };

  const start = new Date(env("SYNC_START_DATE"));
  const since = new Date(Math.max(start.getTime(), Date.now() - 7 * 86_400_000));
  const ready: typeof channels = [];
  for (const channel of channels) {
    try {
      result[channel.name] = await importOrders(channel.name, await channel.api.fetchOrders(since), start);
      ready.push(channel);
    } catch (e) {
      // do not push stock to a channel whose sales could not be read
      result[channel.name] = { error: e instanceof Error ? e.message : "failed" };
    }
  }
  const products = (await prisma.product.findMany()).map((p) => ({
    sku: p.sku,
    flipkartFsn: p.flipkartFsn,
    quantity: p.active ? Math.max(p.stock - p.safetyStock, 0) : 0,
  }));
  for (const channel of ready) {
    try {
      result[`${channel.name}_stockFailed`] = await channel.api.pushStock(products);
    } catch (e) {
      result[`${channel.name}_stockFailed`] = e instanceof Error ? e.message : "failed";
    }
  }
  const problems = channels.flatMap(({ name }) => {
    const read = result[name] as { error?: string; errors?: string[] };
    const failed = result[`${name}_stockFailed`];
    return [
      ...(read?.errors ?? []),
      ...(read?.error ? [`${name} orders could not be read: ${read.error}`] : []),
      ...(Array.isArray(failed) && failed.length ? [`${name} stock not updated for: ${failed.join(", ")}`] : []),
      ...(typeof failed === "string" ? [`${name} stock not updated: ${failed}`] : []),
    ];
  });
  if (problems.length) await alertOwner("Stock sync problem", problems.sort().join("\n"));
  return result;
}
