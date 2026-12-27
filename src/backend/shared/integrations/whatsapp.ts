import { prisma } from "../db";
import { call, configured, env } from "./http";

/**
 * Order update using a template approved by Meta, with two body variables:
 * "Hi {{1}}, your ClownMart order {{2}}."
 * Sent only if the customer ticked the box. A failure never affects the order.
 */
export async function whatsappOrder(orderId: string, update: string) {
  if (!configured("WHATSAPP_ACCESS_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_TEMPLATE_NAME")) return;
  try {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order?.whatsappOptIn || !order.shipPhone) return;
    await call("WhatsApp", `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v26.0"}/${env("WHATSAPP_PHONE_NUMBER_ID")}/messages`, {
      method: "POST",
      headers: { authorization: `Bearer ${env("WHATSAPP_ACCESS_TOKEN")}`, "content-type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: `91${order.shipPhone}`,
        type: "template",
        template: {
          name: env("WHATSAPP_TEMPLATE_NAME"),
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [{ type: "body", parameters: [order.shipName, `#${order.id.slice(-8)} ${update}`].map((text) => ({ type: "text", text })) }],
        },
      }),
    });
  } catch (error) {
    console.error("WhatsApp failed", error);
  }
}
