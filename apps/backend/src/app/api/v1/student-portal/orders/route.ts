import { NextRequest } from "next/server";
import { studentCheckoutSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { studentPortalService } from "@/services/student-portal.service";
import { created, ok } from "@/utils/api-response";
import { statusFilterQuerySchema } from "@/utils/create-crud-handlers";

export const GET = withHandler(
  {
    auth: true,
    permission: "student:portal",
    querySchema: statusFilterQuerySchema,
  },
  async ({ user, query }) => {
    const res = await studentPortalService.listMyOrders(user!, query);
    return ok(res.docs, undefined, res.meta);
  }
);

export const POST = withHandler(
  {
    auth: true,
    permission: "student:portal",
    bodySchema: studentCheckoutSchema,
  },
  async ({ user, body }) => {
    const order = await studentPortalService.createOrder(user!, body);
    return created(order, "تم إرسال طلبك بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
