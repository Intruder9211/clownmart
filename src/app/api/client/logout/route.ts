import { cookies } from "next/headers";
import { COOKIE, customerRoute } from "@/backend/client/auth";

export const POST = customerRoute(async () => {
  (await cookies()).delete(COOKIE);
});
