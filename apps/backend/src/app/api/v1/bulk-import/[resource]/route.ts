import { NextRequest } from "next/server";
import { z } from "zod";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { bulkImportService } from "@/services/bulk-import.service";
import { AppError } from "@/utils/api-error";
import { ok } from "@/utils/api-response";

const bulkImportSchema = z.object({
  rows: z.array(z.record(z.unknown())).min(1, "الملف فارغ"),
});

export const POST = withHandler(
  { auth: true, bodySchema: bulkImportSchema },
  async ({ params, body, user }) => {
    const resource = params.resource ?? "";
    if (!["students", "books", "products"].includes(resource)) {
      throw AppError.badRequest("المورد غير مدعوم للاستيراد");
    }
    if (!["admin", "manager", "staff"].includes(user!.role)) {
      throw AppError.forbidden();
    }
    const result = await bulkImportService.importRows(resource, body.rows, user!);
    return ok(
      result,
      `تم استيراد ${result.importedCount} سجل بنجاح (${result.failedCount} فشل)`
    );
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
