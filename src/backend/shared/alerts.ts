import { createHash } from "node:crypto";
import { prisma } from "./db";
import { notify } from "./integrations/email";

/** Emails the owner. The same message is not repeated within 6 hours. */
export async function alertOwner(subject: string, text: string) {
  console.error(`ALERT ${subject}: ${text}`);
  try {
    const to = process.env.ALERT_EMAIL || process.env.ADMIN_EMAIL;
    if (!to) return;
    const name = `alert:${createHash("sha256").update(subject + text).digest("hex").slice(0, 32)}`;
    const now = Math.floor(Date.now() / 1000);
    const last = await prisma.counter.findUnique({ where: { name } });
    if (last && now - last.value < 6 * 3600) return;
    await prisma.counter.upsert({ where: { name }, create: { name, value: now }, update: { value: now } });
    await notify(to, `ClownMart: ${subject}`, text);
  } catch (error) {
    console.error("Alert failed", error);
  }
}
