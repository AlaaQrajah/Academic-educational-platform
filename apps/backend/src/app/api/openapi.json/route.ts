import { NextResponse } from "next/server";
import { generateOpenApiDocument } from "@/utils/openapi";

export async function GET() {
  return NextResponse.json(generateOpenApiDocument());
}
