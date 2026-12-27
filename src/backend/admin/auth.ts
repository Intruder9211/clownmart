import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { AdminUser } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "../shared/db";
import { AppError, errorResponse } from "../shared/http";

const scryptAsync = promisify(scrypt) as (p: string, s: string, len: number) => Promise<Buffer>;
export const COOKIE = "cm_admin";
const HOURS = 12;

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scryptAsync(password, salt, 64)).toString("hex")}`;
}

async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await scryptAsync(password, salt, 64), Buffer.from(hash, "hex"));
}

function sign(data: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new AppError("AUTH_SECRET is missing or too short", 500);
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export async function login(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  const wrong = new AppError("Wrong email or password", 401);
  if (!admin || !admin.active) throw wrong;
  if (admin.lockedUntil && admin.lockedUntil > new Date()) throw new AppError("Too many tries. Wait 15 minutes", 429);
  if (!(await checkPassword(password, admin.passwordHash))) {
    const { failedAttempts } = await prisma.adminUser.update({
      where: { id: admin.id },
      data: { failedAttempts: { increment: 1 } },
    });
    if (failedAttempts >= 5) {
      await prisma.adminUser.update({
        where: { id: admin.id },
        data: { failedAttempts: 0, lockedUntil: new Date(Date.now() + 15 * 60_000) },
      });
    }
    throw wrong;
  }
  await prisma.adminUser.update({ where: { id: admin.id }, data: { failedAttempts: 0, lockedUntil: null } });
  const data = `${admin.id}.${Date.now() + HOURS * 3_600_000}`;
  (await cookies()).set(COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

async function currentAdmin(): Promise<AdminUser> {
  const denied = new AppError("Please log in", 401);
  const [id, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!id || !expires || !signature) throw denied;
  const expected = Buffer.from(sign(`${id}.${expires}`));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw denied;
  if (Number(expires) < Date.now()) throw denied;
  const admin = await prisma.adminUser.findUnique({ where: { id } });
  if (!admin?.active) throw denied;
  return admin;
}

type Context = { params: Promise<Record<string, string>> };

/** Every admin route must be wrapped with this. */
export function adminRoute(
  handler: (req: Request, ctx: { admin: AdminUser; params: Record<string, string> }) => Promise<unknown>,
  options: { ownerOnly?: boolean } = {},
) {
  return async (req: Request, context: Context) => {
    try {
      const admin = await currentAdmin();
      if (options.ownerOnly && admin.role !== "OWNER") throw new AppError("Only the owner can do this", 403);
      return Response.json((await handler(req, { admin, params: await context.params })) ?? { ok: true });
    } catch (error) {
      return errorResponse(error);
    }
  };
}
