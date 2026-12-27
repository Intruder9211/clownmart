import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { Customer } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "../shared/db";
import { AppError, errorResponse } from "../shared/http";
import { sendLoginCode } from "./email";

export const COOKIE = "cm_customer";
const DAYS = 30;

function sign(data: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new AppError("AUTH_SECRET is missing or too short", 500);
  return createHmac("sha256", secret).update(`customer:${data}`).digest("base64url");
}

function same(a: string, b: string) {
  return a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export async function requestCode(email: string) {
  const last = await prisma.loginCode.findUnique({ where: { email } });
  if (last && Date.now() - last.sentAt.getTime() < 60_000) throw new AppError("Wait 1 minute before asking again", 429);
  const code = String(randomInt(100000, 1000000));
  const data = { codeHash: sign(`${email}:${code}`), attempts: 0, sentAt: new Date(), expiresAt: new Date(Date.now() + 10 * 60_000) };
  await prisma.loginCode.upsert({ where: { email }, create: { email, ...data }, update: data });
  await sendLoginCode(email, code);
}

export async function verifyCode(email: string, code: string, name?: string) {
  const wrong = new AppError("Wrong or expired code", 401);
  // count the try first, so parallel guesses cannot pass the limit
  const counted = await prisma.loginCode.updateMany({
    where: { email, attempts: { lt: 5 }, expiresAt: { gt: new Date() } },
    data: { attempts: { increment: 1 } },
  });
  if (counted.count === 0) throw wrong;
  const row = await prisma.loginCode.findUnique({ where: { email } });
  if (!row || !same(row.codeHash, sign(`${email}:${code}`))) throw wrong;
  if ((await prisma.loginCode.deleteMany({ where: { email, codeHash: row.codeHash } })).count === 0) throw wrong;

  await startSession(email, name);
}

/** Only call after the email has been proven (OTP or Google). */
export async function startSession(email: string, name?: string) {
  const customer = await prisma.customer.upsert({
    where: { email },
    create: { email, name: name || email.split("@")[0] },
    update: {},
  });
  const data = `${customer.id}.${Date.now() + DAYS * 86_400_000}`;
  (await cookies()).set(COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86_400,
  });
}

async function currentCustomer(): Promise<Customer> {
  const denied = new AppError("Please log in", 401);
  const [id, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!id || !expires || !signature) throw denied;
  if (!same(signature, sign(`${id}.${expires}`)) || Number(expires) < Date.now()) throw denied;
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) throw denied;
  return customer;
}

type Context = { params: Promise<Record<string, string>> };

/** Every private customer route must be wrapped with this, and every query must filter by customer.id. */
export function customerRoute(
  handler: (req: Request, ctx: { customer: Customer; params: Record<string, string> }) => Promise<unknown>,
) {
  return async (req: Request, context: Context) => {
    try {
      const customer = await currentCustomer();
      return Response.json((await handler(req, { customer, params: await context.params })) ?? { ok: true });
    } catch (error) {
      return errorResponse(error);
    }
  };
}
