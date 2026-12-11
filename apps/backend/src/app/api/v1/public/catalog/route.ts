import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import {
  BookModel,
  CourseModel,
  ProductModel,
  StudentModel,
  TeacherModel,
} from "@/models";
import { getOrSetCache } from "@/utils/cache";
import { ok } from "@/utils/api-response";

export const GET = withHandler({}, async () => {
  const catalog = await getOrSetCache("public:catalog", 60, async () => {
    const [studentsCount, coursesCount, booksCount, teachersCount, courses, books] =
      await Promise.all([
        StudentModel.countDocuments(),
        CourseModel.countDocuments({ status: "published" }),
        BookModel.countDocuments(),
        TeacherModel.countDocuments(),
        CourseModel.find({ status: "published" })
          .sort({ enrolledCount: -1 })
          .limit(3)
          .populate("teacherId", "name")
          .populate("categoryId", "name"),
        BookModel.find().sort({ createdAt: -1 }).limit(3).populate("categoryId", "name"),
      ]);

    const productsCount = await ProductModel.countDocuments();

    return {
      stats: {
        studentsCount,
        coursesCount,
        booksCount,
        teachersCount,
        productsCount,
      },
      featuredCourses: courses.map((c) => {
        const raw = c.toJSON() as unknown as Record<string, unknown>;
        const teacher = raw.teacherId as { name?: string } | undefined;
        const category = raw.categoryId as { name?: string } | undefined;
        return {
          id: raw.id,
          title: raw.title,
          description: raw.description,
          price: raw.price,
          durationHours: raw.durationHours,
          enrolledCount: raw.enrolledCount,
          lessonsCount: Array.isArray(raw.lessons) ? raw.lessons.length : 0,
          teacherName: teacher?.name ?? "مدرب معتمد",
          categoryName: category?.name ?? "تقنية",
        };
      }),
      featuredBooks: books.map((b) => {
        const raw = b.toJSON() as unknown as Record<string, unknown>;
        const category = raw.categoryId as { name?: string } | undefined;
        return {
          id: raw.id,
          title: raw.title,
          author: raw.author,
          price: raw.price,
          format: raw.format,
          categoryName: category?.name ?? "مناهج",
        };
      }),
    };
  });

  return ok(catalog);
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
