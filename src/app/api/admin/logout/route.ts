import { cookies } from "next/headers";
import { COOKIE, adminRoute } from "@/backend/admin/auth";

export const POST = adminRoute(async () => {
  (await cookies()).delete(COOKIE);
});
