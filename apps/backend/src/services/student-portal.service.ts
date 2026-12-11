import { nanoid } from "nanoid";
import type {
  PaginationQuery,
  StudentCheckoutInput,
  StudentPortalOverviewDTO,
} from "@repo/shared";
import {
  BookModel,
  CourseModel,
  NotificationModel,
  OrderModel,
  ProductModel,
  StudentModel,
  UserModel,
} from "@/models";
import { orderRepository, buildSearchFilter } from "@/repositories";
import { AppError } from "@/utils/api-error";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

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

function mapCourseDoc(raw: Record<string, unknown>) {
  const teacher = raw.teacherId as { id?: string; _id?: string; name?: string } | undefined;
  const category = raw.categoryId as { id?: string; _id?: string; name?: string } | undefined;
  return {
    ...raw,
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
      enrolledCourseDoc,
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
      student.courseId
        ? CourseModel.findById(student.courseId)
            .populate("teacherId", "name")
            .populate("categoryId", "name")
        : Promise.resolve(null),
    ]);

    const ordersTotalAgg = await OrderModel.aggregate([
      { $match: { customerEmail: email, status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const ordersTotal = Math.round(ordersTotalAgg[0]?.total ?? 0);

    return {
      student: student.toJSON() as unknown as StudentPortalOverviewDTO["student"],
      enrolledCourse: enrolledCourseDoc
        ? (mapCourseDoc(
            enrolledCourseDoc.toJSON() as unknown as Record<string, unknown>
          ) as unknown as StudentPortalOverviewDTO["enrolledCourse"])
        : null,
      stats: {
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

  async enrollInCourse(user: JwtPayload, courseId: string) {
    const course = await CourseModel.findById(courseId);
    if (!course) {
      throw AppError.notFound("الدورة المطلوبة غير موجودة");
    }

    const student = await ensureStudentRecord(user);
    if (student.courseId && String(student.courseId) === String(course._id)) {
      throw AppError.conflict("أنت مسجل بالفعل في هذه الدورة");
    }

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
      paymentMethod: "card",
      status: "delivered",
      notes: "تسجيل إلكتروني مباشر في الدورة التدريبية",
    });

    await NotificationModel.create({
      title: "تم تأكيد تسجيلك في الدورة",
      message: `تم تسجيلك بنجاح في دورة "${course.title}" بقيمة $${course.price}`,
      type: "success",
      channel: "system",
      isRead: false,
      link: "/student/courses",
    });

    await recordAuditLog({
      action: "تسجيل طالب في دورة",
      entityType: "course",
      entityId: String(course._id),
      entityName: course.title,
      actor: user,
    });

    return { student: student.toJSON(), order: order.toJSON() };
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

    const totalAmount = Number(
      resolvedItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0).toFixed(2)
    );

    const order = await OrderModel.create({
      orderNumber: `ORD-${nanoid(6).toUpperCase()}`,
      customerName: student.name,
      customerEmail: student.email,
      customerPhone: student.phone,
      shippingAddress: input.shippingAddress,
      items: resolvedItems,
      totalAmount,
      paymentMethod: input.paymentMethod,
      status: "pending",
      notes: input.notes ?? "",
    });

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
