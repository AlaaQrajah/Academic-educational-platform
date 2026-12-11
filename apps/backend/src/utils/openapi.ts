import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  bookSchema,
  categorySchema,
  courseSchema,
  loginSchema,
  orderSchema,
  productSchema,
  registerSchema,
  studentSchema,
  teacherSchema,
} from "@repo/shared";

extendZodWithOpenApi(z);

export function generateOpenApiDocument() {
  const registry = new OpenAPIRegistry();

  registry.registerComponent("securitySchemes", "bearerAuth", {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
  });

  const registerCrud = (path: string, tag: string, schema: z.ZodTypeAny) => {
    registry.registerPath({
      method: "get",
      path,
      tags: [tag],
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: `List ${tag}` } },
    });
    registry.registerPath({
      method: "post",
      path,
      tags: [tag],
      security: [{ bearerAuth: [] }],
      request: {
        body: {
          content: { "application/json": { schema } },
        },
      },
      responses: { 201: { description: `Create ${tag}` } },
    });
  };

  registry.registerPath({
    method: "get",
    path: "/api/health",
    tags: ["System"],
    responses: { 200: { description: "Healthcheck" } },
  });

  registry.registerPath({
    method: "post",
    path: "/api/v1/auth/login",
    tags: ["Auth"],
    request: { body: { content: { "application/json": { schema: loginSchema } } } },
    responses: { 200: { description: "Authenticated user and tokens" } },
  });

  registry.registerPath({
    method: "post",
    path: "/api/v1/auth/register",
    tags: ["Auth"],
    request: { body: { content: { "application/json": { schema: registerSchema } } } },
    responses: { 201: { description: "Registered user and tokens" } },
  });

  registerCrud("/api/v1/students", "Students", studentSchema);
  registerCrud("/api/v1/teachers", "Teachers", teacherSchema);
  registerCrud("/api/v1/courses", "Courses", courseSchema);
  registerCrud("/api/v1/books", "Books", bookSchema);
  registerCrud("/api/v1/products", "Products", productSchema);
  registerCrud("/api/v1/categories", "Categories", categorySchema);
  registerCrud("/api/v1/orders", "Orders", orderSchema);

  const generator = new OpenApiGeneratorV31(registry.definitions);
  return generator.generateDocument({
    openapi: "3.1.0",
    info: {
      title: "CloudSoft Pro Enterprise API",
      version: "1.0.0",
      description:
        "واجهة البرمجة الموحدة لمنصة CloudSoft لإدارة الطلاب، الدورات، الكتب، المنتجات، والطلبات.",
    },
    servers: [{ url: "/" }],
  });
}
