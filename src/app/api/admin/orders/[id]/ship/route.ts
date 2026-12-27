import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";
import { assignAwb, createShipment } from "@/backend/shared/integrations/shiprocket";

const box = z.object({ length: z.number().positive(), breadth: z.number().positive(), height: z.number().positive(), weight: z.number().positive() });

export const POST = adminRoute(async (req, { params }) => {
  const size = box.parse(await req.json());
  const order = await prisma.order.findUniqueOrThrow({ where: { id: params.id }, include: { items: { include: { product: true } }, customer: true } });
  if (order.channel !== "WEBSITE" || order.status !== "CONFIRMED") throw new AppError("Only confirmed website orders can be shipped here", 409);
  let shipmentId = order.shipmentId;
  if (!shipmentId) {
    const [first, ...rest] = order.shipName.split(" ");
    const created = await createShipment({
      order_id: order.id,
      order_date: order.createdAt.toISOString().slice(0, 10),
      payment_method: order.paymentMethod === "COD" ? "COD" : "Prepaid",
      sub_total: Number(order.total),
      shipping_is_billing: true,
      billing_customer_name: first,
      billing_last_name: rest.join(" "),
      billing_address: order.address,
      billing_city: order.city,
      billing_state: order.shipState,
      billing_country: "India",
      billing_pincode: order.pincode,
      billing_phone: order.shipPhone,
      billing_email: order.customer?.email,
      order_items: order.items.map((i) => ({ name: i.name, sku: i.product.sku, units: i.quantity, selling_price: Number(i.price) })),
      ...size,
    });
    shipmentId = String(created.shipment_id);
    await prisma.order.update({ where: { id: order.id }, data: { shipmentId, shiprocketId: String(created.order_id) } });
  }
  const assigned = await assignAwb(shipmentId);
  const awb: string | undefined = assigned.response?.data?.awb_code;
  if (!awb) throw new AppError("Shipment made, but no courier number yet. Check Shiprocket and try again", 502);
  return prisma.order.update({ where: { id: order.id }, data: { awb } });
});
