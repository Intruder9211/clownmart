import { customerRoute } from "@/backend/client/auth";
import { cancelOrder } from "@/backend/client/orders";

export const POST = customerRoute(async (_req, { customer, params }) => cancelOrder(customer.id, params.id));
