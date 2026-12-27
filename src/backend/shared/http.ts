import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function errorResponse(error: unknown): Response {
  if (error instanceof AppError) return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof ZodError) return Response.json({ error: "Invalid input", details: error.issues }, { status: 400 });
  if (error instanceof SyntaxError) return Response.json({ error: "Invalid JSON" }, { status: 400 });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return Response.json({ error: "Already exists" }, { status: 409 });
    if (error.code === "P2025") return Response.json({ error: "Not found" }, { status: 404 });
    if (error.code === "P2034") return Response.json({ error: "Busy, please try again" }, { status: 409 });
    if (error.code === "P2003") return Response.json({ error: "Linked record missing or in use" }, { status: 409 });
  }
  console.error(error);
  return Response.json({ error: "Server error" }, { status: 500 });
}
