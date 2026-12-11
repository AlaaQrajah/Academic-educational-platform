import { nanoid } from "nanoid";
import type {
  PaginationQuery,
  QuizAttemptResultDTO,
  StudentCheckoutInput,
  StudentPortalOverviewDTO,
} from "@repo/shared";
import {
  BookModel,
  CertificateModel,
  CourseModel,
  EnrollmentModel,
  NotificationModel,
  OrderModel,
  ProductModel,
  StudentModel,
  UserModel,
} from "@/models";
import { buildSearchFilter, orderRepository } from "@/repositories";
import { AppError } from "@/utils/api-error";
import { invalidateCachePrefix } from "@/utils/cache";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";
import { couponService } from "./coupon.service";
import {
  sendCertificateEmail,
  sendEnrollmentEmail,
  sendOrderConfirmationEmail,
} from "./email.service";

async function ensureStudentRecord(user: JwtPayload) {
  let student = await StudentModel.findOne({ email: user.email.toLowerCase() });
  if (!student) {
    const dbUser = await UserModel.findById(user.sub).lean();
    student = await StudentModel.create({
      studentCode: `STD-${Math.floor(1000 + Math.random() * 9000)}`,
      name: dbUser?.name || user.name,
      email: user.email.toLowerCase(),
      phone: dbUser?.phone || "0500000000",
      courseName: "",
      status: "active",
      avatar: dbUser?.avatar || "/images/avatar.png",
      notes: "",
      totalPaid: 0,
    });
  }
  return student;
}

function mapCourseDoc(raw: Record<string, unknown>): Record<string, unknown> {
  const teacher = raw.teacherId as { id?: string; _id?: string; name?: string } | undefined;
  const category = raw.categoryId as { id?: string; _id?: string; name?: string } | undefined;
  return {
    ...raw,
    lessons: Array.isArray(raw.lessons) ? raw.lessons : [],
    teacherId:
      typeof teacher === "object" && teacher !== null
        ? String(teacher.id ?? teacher._id ?? "")
        : String(raw.teacherId ?? ""),
    teacherName: typeof teacher === "object" && teacher !== null ? teacher.name ?? "" : "",
    categoryId:
      typeof category === "object" && category !== null
        ? String(category.id ?? category._id ?? "")
        : String(raw.categoryId ?? ""),
    categoryName: typeof category === "object" && category !== null ? category.name ?? "" : "",
  };
}

function mapEnrollmentDoc(raw: Record<string, unknown>) {
  const courseObj =
    raw.courseId && typeof raw.courseId === "object"
      ? mapCourseDoc(raw.courseId as Record<string, unknown>)
      : null;
  return {
    ...raw,
    courseId: courseObj ? String(courseObj.id ?? courseObj._id ?? "") : String(raw.courseId ?? ""),
    course: courseObj,
  };
}

export const studentPortalService = {
  async getOverview(user: JwtPayload): Promise<StudentPortalOverviewDTO> {
    const student = await ensureStudentRecord(user);
    const email = user.email.toLowerCase();

    const [
      coursesAvailable,
      booksAvailable,
      myOrders,
      myOrdersCount,
      recommendedDocs,
      enrollmentDocs,
      certificatesCount,
    ] = await Promise.all([
      CourseModel.countDocuments({ status: "published" }),
      BookModel.countDocuments(),
      OrderModel.find({ customerEmail: email }).sort({ createdAt: -1 }).limit(5),
      OrderModel.countDocuments({ customerEmail: email }),
      CourseModel.find({ status: "published" })
        .sort({ enrolledCount: -1 })
        .limit(4)
        .populate("teacherId", "name")
        .populate("categoryId", "name"),
      EnrollmentModel.find({ studentEmail: email })
        .sort({ enrolledAt: -1 })
        .populate({
          path: "courseId",
          populate: [
            { path: "teacherId", select: "name" },
            { path: "categoryId", select: "name" },
          ],
        }),
      CertificateModel.countDocuments({ studentEmail: email }),
    ]);

    const mappedEnrollments = enrollmentDocs.map(
      (e) =>
        mapEnrollmentDoc(
          e.toJSON() as unknown as Record<string, unknown>
        ) as unknown as StudentPortalOverviewDTO["enrollments"][number]
    );

    const primaryCourse = mappedEnrollments[0]?.course ?? null;

    const ordersTotalAgg = await OrderModel.aggregate([
      { $match: { customerEmail: email, status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const ordersTotal = Math.round(ordersTotalAgg[0]?.total ?? 0);

    return {
      student: student.toJSON() as unknown as StudentPortalOverviewDTO["student"],
      enrolledCourse: primaryCourse,
      enrollments: mappedEnrollments,
      certificatesCount,
      stats: {
        enrolledCoursesCount: mappedEnrollments.length,
        coursesAvailable,
        booksAvailable,
        myOrdersCount,
        totalSpent: Math.max(student.totalPaid, ordersTotal),
      },
      recentOrders: myOrders.map(
        (o) => o.toJSON() as unknown as StudentPortalOverviewDTO["recentOrders"][number]
      ),
      recommendedCourses: recommendedDocs.map(
        (c) =>
          mapCourseDoc(
            c.toJSON() as unknown as Record<string, unknown>
          ) as unknown as StudentPortalOverviewDTO["recommendedCourses"][number]
      ),
    };
  },

  async listEnrollments(user: JwtPayload) {
    const email = user.email.toLowerCase();
    const docs = await EnrollmentModel.find({ studentEmail: email })
      .sort({ enrolledAt: -1 })
      .populate({
        path: "courseId",
        populate: [
          { path: "teacherId", select: "name" },
          { path: "categoryId", select: "name" },
        ],
      });

    return docs.map((d) => mapEnrollmentDoc(d.toJSON() as unknown as Record<string, unknown>));
  },

  async enrollInCourse(user: JwtPayload, courseId: string) {
    const course = await CourseModel.findById(courseId).populate("teacherId", "name");
    if (!course) {
      throw AppError.notFound("الدورة المطلوبة غير موجودة");
    }

    const student = await ensureStudentRecord(user);
    const email = user.email.toLowerCase();

    const existing = await EnrollmentModel.findOne({
      studentEmail: email,
      courseId: course._id,
    });
    if (existing) {
      throw AppError.conflict("أنت مسجل بالفعل في هذه الدورة");
    }

    const enrollment = await EnrollmentModel.create({
      studentId: student._id,
      studentEmail: email,
      courseId: course._id,
      completedLessonIds: [],
      progressPercent: 0,
      status: "active",
      enrolledAt: new Date(),
    });

    student.courseId = course._id as typeof student.courseId;
    student.courseName = course.title;
    student.totalPaid = Number((student.totalPaid + course.price).toFixed(2));
    await student.save();

    await CourseModel.findByIdAndUpdate(course._id, { $inc: { enrolledCount: 1 } });

    const order = await OrderModel.create({
      orderNumber: `CRS-${nanoid(6).toUpperCase()}`,
      customerName: student.name,
      customerEmail: student.email,
      customerPhone: student.phone,
      shippingAddress: "وصول رقمي فوري عبر المنصة",
      items: [
        {
          itemType: "course",
          itemId: String(course._id),
          title: course.title,
          quantity: 1,
          unitPrice: course.price,
        },
      ],
      totalAmount: course.price,
      subtotalAmount: course.price,
      discountAmount: 0,
      paymentMethod: "card",
      paymentStatus: "paid",
      status: "delivered",
      notes: "تسجيل إلكتروني مباشر في الدورة التدريبية",
    });

    await invalidateCachePrefix("dashboard:");
    sendEnrollmentEmail({
      to: student.email,
      studentName: student.name,
      courseTitle: course.title,
      courseId: String(course._id),
    }).catch(() => undefined);

    await NotificationModel.create({
      title: "تم تأكيد تسجيلك في الدورة",
      message: `تم تسجيلك بنجاح في دورة "${course.title}" بقيمة $${course.price}`,
      type: "success",
      channel: "system",
      isRead: false,
      link: `/student/courses/${String(course._id)}/learn`,
    });

    await recordAuditLog({
      action: "تسجيل طالب في دورة",
      entityType: "course",
      entityId: String(course._id),
      entityName: course.title,
      actor: user,
    });

    return {
      enrollment: enrollment.toJSON(),
      student: student.toJSON(),
      order: order.toJSON(),
    };
  },

  async toggleLessonProgress(
    user: JwtPayload,
    courseId: string,
    lessonId: string,
    completed: boolean
  ) {
    const email = user.email.toLowerCase();
    const [enrollment, course] = await Promise.all([
      EnrollmentModel.findOne({ studentEmail: email, courseId }),
      CourseModel.findById(courseId).populate("teacherId", "name"),
    ]);

    if (!enrollment || !course) {
      throw AppError.notFound("الاشتراك أو الدورة غير موجودة");
    }

    const validLessonIds = new Set((course.lessons ?? []).map((l) => l.id));
    if (!validLessonIds.has(lessonId)) {
      throw AppError.notFound("الدرس المطلوب غير موجود في هذه الدورة");
    }

    const nextSet = new Set(enrollment.completedLessonIds);
    if (completed) {
      nextSet.add(lessonId);
    } else {
      nextSet.delete(lessonId);
    }

    const totalLessons = Math.max(1, course.lessons.length);
    const completedIds = Array.from(nextSet).filter((id) => validLessonIds.has(id));
    const progressPercent = Math.min(
      100,
      Math.round((completedIds.length / totalLessons) * 100)
    );

    enrollment.completedLessonIds = completedIds;
    enrollment.progressPercent = progressPercent;

    let issuedCertificate = null;
    const requiresQuiz = Boolean(
      course.quiz?.isRequiredForCertificate && (course.quiz?.questions?.length ?? 0) > 0
    );
    const canIssueCertificate = progressPercent === 100 && (!requiresQuiz || enrollment.quizPassed);

    if (canIssueCertificate) {
      enrollment.status = "completed";
      enrollment.completedAt = enrollment.completedAt ?? new Date();

      const existingCert = await CertificateModel.findOne({
        studentEmail: email,
        courseId: course._id,
      });

      if (!existingCert) {
        const student = await ensureStudentRecord(user);
        const teacherObj = course.teacherId as unknown as { name?: string };
        issuedCertificate = await CertificateModel.create({
          certificateCode: `CERT-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`,
          studentName: student.name,
          studentEmail: email,
          courseId: course._id,
          courseTitle: course.title,
          instructorName: teacherObj?.name || "هيئة التدريس",
          issuedAt: new Date(),
        });

        await NotificationModel.create({
          title: "تهانينا! صدرت شهادتك",
          message: `أتممت دورة "${course.title}" بنسبة 100% وتم إصدار شهادة الإتمام (${issuedCertificate.certificateCode})`,
          type: "success",
          channel: "system",
          isRead: false,
          link: "/student/certificates",
        });

        sendCertificateEmail({
          to: email,
          studentName: student.name,
          courseTitle: course.title,
          certificateCode: issuedCertificate.certificateCode,
        }).catch(() => undefined);
      } else {
        issuedCertificate = existingCert;
      }
    } else {
      enrollment.status = "active";
      enrollment.completedAt = null;
    }

    await enrollment.save();

    return {
      enrollment: enrollment.toJSON(),
      certificate: issuedCertificate ? issuedCertificate.toJSON() : null,
      quizRequiredToComplete: requiresQuiz && progressPercent === 100 && !enrollment.quizPassed,
    };
  },

  async submitCourseQuiz(
    user: JwtPayload,
    courseId: string,
    answers: number[]
  ): Promise<QuizAttemptResultDTO> {
    const email = user.email.toLowerCase();
    const [enrollment, course] = await Promise.all([
      EnrollmentModel.findOne({ studentEmail: email, courseId }),
      CourseModel.findById(courseId).populate("teacherId", "name"),
    ]);

    if (!enrollment || !course) {
      throw AppError.notFound("الاشتراك أو الدورة غير موجودة");
    }

    const questions = course.quiz?.questions ?? [];
    if (questions.length === 0) {
      throw AppError.badRequest("لا يحتوي هذا المساق على اختبار حالياً");
    }

    let correctCount = 0;
    const details = questions.map((q, idx) => {
      const selectedIndex = Number(answers[idx] ?? -1);
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation ?? "",
      };
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const passingScore = course.quiz?.passingScore ?? 70;
    const passed = score >= passingScore;

    enrollment.quizScore = score;
    enrollment.quizPassed = Boolean(enrollment.quizPassed || passed);
    enrollment.quizAttemptsCount = (enrollment.quizAttemptsCount ?? 0) + 1;

    let issuedCertificate = null;
    if (enrollment.progressPercent === 100 && enrollment.quizPassed) {
      enrollment.status = "completed";
      enrollment.completedAt = enrollment.completedAt ?? new Date();

      const existingCert = await CertificateModel.findOne({
        studentEmail: email,
        courseId: course._id,
      });

      if (!existingCert) {
        const student = await ensureStudentRecord(user);
        const teacherObj = course.teacherId as unknown as { name?: string };
        issuedCertificate = await CertificateModel.create({
          certificateCode: `CERT-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`,
          studentName: student.name,
          studentEmail: email,
          courseId: course._id,
          courseTitle: course.title,
          instructorName: teacherObj?.name || "هيئة التدريس",
          issuedAt: new Date(),
        });

        await NotificationModel.create({
          title: "تهانينا! اجتزت الاختبار وصدرت شهادتك",
          message: `حصلت على ${score}% في اختبار "${course.title}" وصدرت شهادتك (${issuedCertificate.certificateCode})`,
          type: "success",
          channel: "system",
          isRead: false,
          link: "/student/certificates",
        });

        sendCertificateEmail({
          to: email,
          studentName: student.name,
          courseTitle: course.title,
          certificateCode: issuedCertificate.certificateCode,
        }).catch(() => undefined);
      } else {
        issuedCertificate = existingCert;
      }
    }

    await enrollment.save();

    return {
      score,
      correctCount,
      totalQuestions: questions.length,
      passingScore,
      passed,
      certificate: issuedCertificate
        ? (issuedCertificate.toJSON() as unknown as QuizAttemptResultDTO["certificate"])
        : null,
      details,
    };
  },

  async listMyCertificates(user: JwtPayload) {
    const docs = await CertificateModel.find({
      studentEmail: user.email.toLowerCase(),
    }).sort({ issuedAt: -1 });
    return docs.map((d) => d.toJSON());
  },

  async verifyCertificate(code: string) {
    const cert = await CertificateModel.findOne({
      certificateCode: code.trim().toUpperCase(),
    });
    if (!cert) {
      throw AppError.notFound("رقم الشهادة غير موجود أو غير صالح");
    }
    return cert.toJSON();
  },

  async listMyOrders(user: JwtPayload, query: PaginationQuery & { status?: string }) {
    const filter = {
      customerEmail: user.email.toLowerCase(),
      ...buildSearchFilter(query.search, ["orderNumber", "shippingAddress"]),
      ...(query.status && query.status !== "all" ? { status: query.status } : {}),
    };
    return orderRepository.findPaginated(filter, query);
  },

  async createOrder(user: JwtPayload, input: StudentCheckoutInput) {
    const student = await ensureStudentRecord(user);
    const resolvedItems = [];

    for (const item of input.items) {
      if (item.itemType === "book") {
        const book = await BookModel.findById(item.itemId);
        if (!book) throw AppError.notFound("أحد الكتب المطلوبة غير موجود");
        if (book.stock < item.quantity) {
          throw AppError.badRequest(`الكمية المتوفرة من كتاب "${book.title}" غير كافية`);
        }
        book.stock -= item.quantity;
        await book.save();
        resolvedItems.push({
          itemType: "book" as const,
          itemId: String(book._id),
          title: book.title,
          quantity: item.quantity,
          unitPrice: book.price,
        });
      } else {
        const product = await ProductModel.findById(item.itemId);
        if (!product) throw AppError.notFound("أحد المنتجات المطلوبة غير موجود");
        if (!product.isAvailable || product.stock < item.quantity) {
          throw AppError.badRequest(`الكمية المتوفرة من "${product.name}" غير كافية`);
        }
        product.stock -= item.quantity;
        await product.save();
        const unitPrice = Number(
          (product.price * (1 - (product.discountPercent || 0) / 100)).toFixed(2)
        );
        resolvedItems.push({
          itemType: "product" as const,
          itemId: String(product._id),
          title: product.name,
          quantity: item.quantity,
          unitPrice,
        });
      }
    }

    const subtotalAmount = Number(
      resolvedItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0).toFixed(2)
    );

    let discountAmount = 0;
    let appliedCoupon = "";
    if (input.couponCode && input.couponCode.trim()) {
      const couponResult = await couponService.validateCoupon(
        input.couponCode,
        subtotalAmount
      );
      discountAmount = couponResult.discountAmount;
      appliedCoupon = couponResult.code;
      await couponService.incrementUsage(appliedCoupon);
    }

    const totalAmount = Number(Math.max(0, subtotalAmount - discountAmount).toFixed(2));

    const order = await OrderModel.create({
      orderNumber: `ORD-${nanoid(6).toUpperCase()}`,
      customerName: student.name,
      customerEmail: student.email,
      customerPhone: student.phone,
      shippingAddress: input.shippingAddress,
      items: resolvedItems,
      subtotalAmount,
      discountAmount,
      couponCode: appliedCoupon,
      totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === "cash_on_delivery" ? "pending" : "pending",
      status: "pending",
      notes: input.notes ?? "",
    });

    await invalidateCachePrefix("dashboard:");
    sendOrderConfirmationEmail({
      to: student.email,
      customerName: student.name,
      orderNumber: order.orderNumber,
      totalAmount,
    }).catch(() => undefined);

    await NotificationModel.create({
      title: `طلب جديد ${order.orderNumber}`,
      message: `تم استلام طلب الطالب ${student.name} بقيمة $${totalAmount}`,
      type: "info",
      channel: "system",
      isRead: false,
      link: "/student/orders",
    });

    await recordAuditLog({
      action: "طلب جديد من بوابة الطالب",
      entityType: "order",
      entityId: order.id,
      entityName: order.orderNumber,
      actor: user,
    });

    return order.toJSON();
  },
};
