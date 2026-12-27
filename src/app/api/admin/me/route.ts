import { adminRoute } from "@/backend/admin/auth";

export const GET = adminRoute(async (_req, { admin }) => ({ email: admin.email, name: admin.name, role: admin.role }));
