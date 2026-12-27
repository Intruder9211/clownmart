// Creates the owner login. Run: npm run create-admin
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { PrismaClient } from "@prisma/client";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.ADMIN_EMAIL || (await rl.question("Admin email: "))).trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || (await rl.question("Password (10+ characters, visible while typing): "));
rl.close();
if (!email.includes("@") || password.length < 10) throw new Error("Need a valid email and a password of 10+ characters");

const salt = randomBytes(16).toString("hex");
const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
const prisma = new PrismaClient();
await prisma.adminUser.upsert({
  where: { email },
  create: { email, name: "Owner", role: "OWNER", passwordHash },
  update: { passwordHash, role: "OWNER", active: true, failedAttempts: 0, lockedUntil: null },
});
console.log("Owner ready:", email);
await prisma.$disconnect();
