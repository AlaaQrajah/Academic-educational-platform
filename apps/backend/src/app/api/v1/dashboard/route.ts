import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { dashboardService } from "@/services/dashboard.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler(
  { auth: true, permission: "dashboard:read" },
  async () => {
    const overview = await dashboardService.getOverview();
    return ok(overview);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
