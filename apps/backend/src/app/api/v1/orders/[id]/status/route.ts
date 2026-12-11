import { NextRequest } from "next/server";
import { updateOrderStatusSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { orderService } from "@/services/crud.service";
import { ok } from "@/utils/api-response";

export const PATCH = withHandler(
  {
    auth: true,
    permission: "orders:manage",
    bodySchema: updateOrderStatusSchema,
  },
  async ({ params, body, user }) => {
    const updated = await orderService.updateStatus(params.id ?? "", body.status, user);
    return ok(updated, "تم تحديث حالة الطلب");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
