import { adminRoute } from "@/backend/admin/auth";
import { runSync } from "@/backend/shared/inventory/sync";

export const POST = adminRoute(async () => runSync());
