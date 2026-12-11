import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { studentPortalService } from "@/services/student-portal.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler({}, async ({ params }) => {
  const cert = await studentPortalService.verifyCertificate(params.code ?? "");
  return ok(cert);
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
