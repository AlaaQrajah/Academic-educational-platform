import { nanoid } from "nanoid";
import type { InstructorOverviewDTO, PaginationQuery } from "@repo/shared";
import {
  CourseModel,
  EnrollmentModel,
  StudentModel,
  TeacherModel,
} from "@/models";
import { buildSearchFilter, courseRepository } from "@/repositories";
import { AppError } from "@/utils/api-error";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

async function resolveInstructorTeacher(user: JwtPayload) {
  let teacher = await TeacherModel.findOne({ email: user.email.toLowerCase() });
  if (!teacher) {
    teacher = await TeacherModel.create({
      name: user.name,
      email: user.email.toLowerCase(),
      phone: "0550000000",
      specialization: "تدريب وتطوير برمجيات",
      qualification: "مدرب معتمد",
      rating: 4.9,
      coursesCount: 0,
      status: "active",
      bio: "مدرس في منصة CloudSoft Pro",
    });
  }
  return teacher;
}

function normalizeLessons(lessons?: Array<Record<string, unknown>>) {
  if (!Array.isArray(lessons)) return [];
  return lessons.map((l, idx) => ({
    id: String(l.id || `les-${nanoid(6)}`),
    title: String(l.title || ""),
    durationMinutes: Number(l.durationMinutes || 15),
    videoUrl: String(l.videoUrl || ""),
    content: String(l.content || ""),
    order: Number(l.order || idx + 1),
  }));
}

function normalizeQuiz(quiz: unknown) {
  if (!quiz || typeof quiz !== "object") return undefined;
  const q = quiz as Record<string, unknown>;
  const questions = Array.isArray(q.questions)
    ? (q.questions as Array<Record<string, unknown>>).map((item) => ({
        id: String(item.id || `q-${nanoid(6)}`),
        question: String(item.question || ""),
        options: Array.isArray(item.options) ? item.options.map(String) : [],
        correctIndex: Number(item.correctIndex || 0),
        explanation: String(item.explanation || ""),
      }))
    : [];
  return {
    title: String(q.title || "اختبار إتمام الدورة"),
    passingScore: Number(q.passingScore || 70),
    isRequiredForCertificate: Boolean(q.isRequiredForCertificate),
    questions,
  };
}

export const instructorService = {
  async getOverview(user: JwtPayload): Promise<InstructorOverviewDTO> {
    const teacher = await resolveInstructorTeacher(user);
    const courseDocs = await CourseModel.find({ teacherId: teacher._id })
      .sort({ createdAt: -1 })
      .populate("teacherId", "name")
      .populate("categoryId", "name");

    const courseIds = courseDocs.map((c) => c._id);
    const enrollmentDocs = await EnrollmentModel.find({
      courseId: { $in: courseIds },
    })
      .sort({ enrolledAt: -1 })
      .limit(12)
      .populate("courseId", "title");

    const emails = Array.from(new Set(enrollmentDocs.map((e) => e.studentEmail)));
    const students = await StudentModel.find({ email: { $in: emails } }).lean();
    const studentNameMap = new Map(students.map((s) => [s.email, s.name]));

    const allEnrollmentsCount = await EnrollmentModel.countDocuments({
      courseId: { $in: courseIds },
    });
    const completedCount = await EnrollmentModel.countDocuments({
      courseId: { $in: courseIds },
      status: "completed",
    });

    const avgAgg = await EnrollmentModel.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: null, avg: { $avg: "$progressPercent" } } },
    ]);

    const courses = courseDocs.map((c) => {
      const raw = c.toJSON() as unknown as Record<string, unknown>;
      const t = raw.teacherId as { id?: string; _id?: string; name?: string } | undefined;
      const cat = raw.categoryId as { id?: string; _id?: string; name?: string } | undefined;
      return {
        ...raw,
        teacherId: typeof t === "object" && t ? String(t.id ?? t._id ?? "") : String(raw.teacherId ?? ""),
        teacherName: typeof t === "object" && t ? t.name ?? "" : teacher.name,
        categoryId: typeof cat === "object" && cat ? String(cat.id ?? cat._id ?? "") : String(raw.categoryId ?? ""),
        categoryName: typeof cat === "object" && cat ? cat.name ?? "" : "",
      };
    });

    return {
      teacherName: teacher.name,
      specialization: teacher.specialization,
      rating: teacher.rating,
      stats: {
        myCoursesCount: courses.length,
        totalStudentsCount: allEnrollmentsCount,
        completedEnrollmentsCount: completedCount,
        avgProgressPercent: Math.round(avgAgg[0]?.avg ?? 0),
      },
      courses: courses as unknown as InstructorOverviewDTO["courses"],
      recentEnrollments: enrollmentDocs.map((e) => {
        const courseObj = e.courseId as unknown as { title?: string } | null;
        return {
          id: e.id,
          studentName: studentNameMap.get(e.studentEmail) ?? e.studentEmail,
          studentEmail: e.studentEmail,
          courseTitle: courseObj?.title ?? "دورة",
          progressPercent: e.progressPercent,
          status: e.status,
          enrolledAt: e.enrolledAt.toISOString(),
        };
      }),
    };
  },

  async listCourses(user: JwtPayload, query: PaginationQuery & { status?: string }) {
    const teacher = await resolveInstructorTeacher(user);
    const filter = {
      teacherId: teacher._id,
      ...buildSearchFilter(query.search, ["title", "description"]),
      ...(query.status && query.status !== "all" ? { status: query.status } : {}),
    };
    return courseRepository.findPaginated(filter, query, [
      { path: "teacherId", select: "name" },
      { path: "categoryId", select: "name" },
    ]);
  },

  async createCourse(user: JwtPayload, data: Record<string, unknown>) {
    const teacher = await resolveInstructorTeacher(user);
    const lessons = normalizeLessons(data.lessons as Array<Record<string, unknown>>);
    const quiz = normalizeQuiz(data.quiz);
    const created = await courseRepository.create({
      ...data,
      teacherId: teacher._id,
      lessons,
      ...(quiz ? { quiz } : {}),
    });
    await TeacherModel.findByIdAndUpdate(teacher._id, { $inc: { coursesCount: 1 } });
    await recordAuditLog({
      action: "إنشاء دورة بواسطة المدرس",
      entityType: "course",
      entityId: created.id,
      entityName: created.title,
      actor: user,
    });
    return created.toJSON();
  },

  async updateCourse(user: JwtPayload, courseId: string, data: Record<string, unknown>) {
    const teacher = await resolveInstructorTeacher(user);
    const existing = await CourseModel.findById(courseId);
    if (!existing) throw AppError.notFound("الدورة غير موجودة");
    if (String(existing.teacherId) !== String(teacher._id) && user.role !== "admin") {
      throw AppError.forbidden("لا يمكنك تعديل دورة لا تتبع لك");
    }
    const payload = { ...data };
    if (Array.isArray(data.lessons)) {
      payload.lessons = normalizeLessons(data.lessons as Array<Record<string, unknown>>);
    }
    if (data.quiz) {
      payload.quiz = normalizeQuiz(data.quiz);
    }
    const updated = await courseRepository.updateById(courseId, payload);
    await recordAuditLog({
      action: "تحديث محتوى دورة",
      entityType: "course",
      entityId: courseId,
      entityName: updated?.title ?? existing.title,
      actor: user,
    });
    return updated?.toJSON();
  },

  async listStudents(user: JwtPayload, query: PaginationQuery) {
    const teacher = await resolveInstructorTeacher(user);
    const myCourses = await CourseModel.find({ teacherId: teacher._id }).select("_id title");
    const courseIds = myCourses.map((c) => c._id);

    const enrollments = await EnrollmentModel.find({
      courseId: { $in: courseIds },
    })
      .sort({ enrolledAt: -1 })
      .populate("courseId", "title");

    const emails = Array.from(new Set(enrollments.map((e) => e.studentEmail)));
    const students = await StudentModel.find({ email: { $in: emails } }).lean();
    const studentMap = new Map(students.map((s) => [s.email, s]));

    let rows = enrollments.map((e) => {
      const st = studentMap.get(e.studentEmail);
      const c = e.courseId as unknown as { title?: string } | null;
      return {
        id: e.id,
        studentCode: st?.studentCode ?? "—",
        studentName: st?.name ?? e.studentEmail,
        studentEmail: e.studentEmail,
        phone: st?.phone ?? "—",
        courseTitle: c?.title ?? "—",
        progressPercent: e.progressPercent,
        status: e.status,
        enrolledAt: e.enrolledAt.toISOString(),
      };
    });

    if (query.search?.trim()) {
      const q = query.search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.studentName.toLowerCase().includes(q) ||
          r.studentEmail.toLowerCase().includes(q) ||
          r.courseTitle.toLowerCase().includes(q)
      );
    }

    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / query.limit));
    const start = (query.page - 1) * query.limit;
    const docs = rows.slice(start, start + query.limit);

    return {
      docs,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1,
      },
    };
  },
};
