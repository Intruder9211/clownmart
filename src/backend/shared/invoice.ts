import { prisma } from "./db";
import { AppError } from "./http";
import { env } from "./integrations/http";

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rs = (n: number) => n.toFixed(2);

async function numberFor(orderId: string) {
  return prisma.$transaction(async (tx) => {
    // lock the order row so two requests cannot take two numbers
    const order = await tx.order.update({ where: { id: orderId }, data: { updatedAt: new Date() } });
    if (order.invoiceNo) return order.invoiceNo;
    const { value } = await tx.counter.upsert({ where: { name: "invoice" }, create: { name: "invoice", value: 1 }, update: { value: { increment: 1 } } });
    await tx.order.update({ where: { id: orderId }, data: { invoiceNo: value } });
    return value;
  });
}

/** Printable GST invoice. Prices include GST. Have a CA check the format before using it. */
export async function invoiceHtml(orderId: string, customerId?: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, channel: "WEBSITE", ...(customerId ? { customerId } : {}) }, include: { items: true } });
  if (!order) throw new AppError("Order not found", 404);
  if (!["SHIPPED", "DELIVERED", "RETURNED"].includes(order.status)) throw new AppError("Invoice is ready after the order is shipped", 409);
  const gstin = env("BUSINESS_GSTIN");
  const sameState = order.shipState.trim().toLowerCase() === env("BUSINESS_STATE").trim().toLowerCase();
  const number = await numberFor(order.id);

  const goods = order.items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
  const factor = goods ? (goods - Number(order.discount)) / goods : 1;
  const lines = order.items.map((i) => ({ name: i.name, hsn: i.hsn, qty: i.quantity, rate: i.gstRate, amount: Number(i.price) * i.quantity * factor }));
  if (Number(order.shippingFee) > 0) {
    lines.push({ name: "Shipping", hsn: "", qty: 1, rate: Math.max(...order.items.map((i) => i.gstRate)), amount: Number(order.shippingFee) });
  }
  const rows = lines.map((l) => {
    const taxable = (l.amount * 100) / (100 + l.rate);
    const tax = l.amount - taxable;
    const split = sameState ? `CGST ${rs(tax / 2)}<br>SGST ${rs(tax / 2)}` : `IGST ${rs(tax)}`;
    return `<tr><td>${esc(l.name)}</td><td>${esc(l.hsn)}</td><td>${l.qty}</td><td>${rs(taxable)}</td><td>${l.rate}%</td><td>${split}</td><td>${rs(l.amount)}</td></tr>`;
  });
  return `<!doctype html><meta charset="utf-8"><title>Invoice ${number}</title>
<style>body{font-family:sans-serif;margin:32px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:6px;text-align:left}</style>
<h2>Tax Invoice</h2>
<p><b>${esc(env("BUSINESS_NAME"))}</b><br>${esc(env("BUSINESS_ADDRESS"))}<br>GSTIN: ${esc(gstin)}</p>
<p>Invoice no: CM-${String(number).padStart(5, "0")}<br>Date: ${order.createdAt.toLocaleDateString("en-IN")}<br>Order: ${esc(order.id)}</p>
<p><b>Ship to:</b> ${esc(order.address)}, ${esc(order.city)} ${esc(order.pincode)}</p>
<table><tr><th>Item</th><th>HSN</th><th>Qty</th><th>Taxable ₹</th><th>GST</th><th>Tax ₹</th><th>Total ₹</th></tr>${rows.join("")}</table>
<h3>Grand total: ₹${rs(Number(order.total))}</h3>`;
}
