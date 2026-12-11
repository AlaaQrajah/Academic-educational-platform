import { NextRequest } from "next/server";
import { z } from "zod";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { createPresignedUpload } from "@/services/storage.service";
import { ok } from "@/utils/api-response";

const presignSchema = z.object({
  filename: z.string().min(1),
  contentType: z.string().min(1),
  folder: z.string().optional(),
});

export const POST = withHandler(
  { auth: true, bodySchema: presignSchema },
  async ({ body }) => {
    const result = await createPresignedUpload(body);
    return ok(result);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
