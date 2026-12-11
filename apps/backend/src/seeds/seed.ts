import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}
import { connectDB } from "@/config/db";
import {
  AuditLogModel,
  BookModel,
  CategoryModel,
  CertificateModel,
  CouponModel,
  CourseModel,
  EnrollmentModel,
  LessonQuestionModel,
  NotificationModel,
  OrderModel,
  PasswordResetTokenModel,
  ProductModel,
  SettingsModel,
  StudentModel,
  TeacherModel,
  UserModel,
} from "@/models";
import { hashPassword } from "@/utils/crypto";

const STUDENT_NAMES = [
  "أحمد محمد الراشد",
  "سارة خالد العتيبي",
  "عمر يوسف الشمري",
  "ليلى عبد الله الحربي",
  "ياسين طارق القحطاني",
  "نورة فهد الدوسري",
  "كريم سامي الزهراني",
  "ريم حسن المالكي",
  "طارق زياد الغامدي",
  "مها ناصر السبيعي",
  "زياد عادل البلوي",
  "هدى وليد الجهني",
  "فيصل ماجد العنزي",
  "دانة راشد المطيري",
  "مصطفى جمال السالم",
  "آية حسام التميمي",
  "بلال عماد الخالدي",
  "جنى صالح البقمي",
  "راكان بندر الرشيدي",
  "شهد سعود الحازمي",
  "إياد نبيل الشريف",
  "تالا مروان العسيري",
  "حمزة أنس الفهد",
  "لجين باسل العمري",
  "يزن هيثم المنصور",
];

async function seed() {
  await connectDB();
  console.log("Seeding database...");

  await Promise.all([
    UserModel.deleteMany({}),
    CategoryModel.deleteMany({}),
    TeacherModel.deleteMany({}),
    CourseModel.deleteMany({}),
    LessonQuestionModel.deleteMany({}),
    StudentModel.deleteMany({}),
    EnrollmentModel.deleteMany({}),
    CertificateModel.deleteMany({}),
    PasswordResetTokenModel.deleteMany({}),
    CouponModel.deleteMany({}),
    BookModel.deleteMany({}),
    ProductModel.deleteMany({}),
    OrderModel.deleteMany({}),
    NotificationModel.deleteMany({}),
    AuditLogModel.deleteMany({}),
    SettingsModel.deleteMany({}),
  ]);

  const adminPass = await hashPassword("Admin@123456");
  const managerPass = await hashPassword("Manager@123456");
  const instructorPass = await hashPassword("Instructor@123456");
  const studentPass = await hashPassword("Student@123456");

  const [adminUser] = await UserModel.create([
    {
      name: "علاء عبد الرزاق قراجة",
      email: "admin@cloudsoft.dev",
      passwordHash: adminPass,
      role: "admin",
      phone: "0501234567",
      avatar: "/images/avatar.png",
      isActive: true,
    },
    {
      name: "سلمان مدير العمليات",
      email: "manager@cloudsoft.dev",
      passwordHash: managerPass,
      role: "manager",
      phone: "0507654321",
      avatar: "/images/avatar.png",
      isActive: true,
    },
    {
      name: "د. محمد المنصور",
      email: "instructor@cloudsoft.dev",
      passwordHash: instructorPass,
      role: "instructor",
      phone: "0551112201",
      avatar: "/images/avatar.png",
      isActive: true,
    },
    {
      name: "أحمد محمد الراشد",
      email: "student@cloudsoft.dev",
      passwordHash: studentPass,
      role: "student",
      phone: "0501000000",
      avatar: "/images/avatar.png",
      isActive: true,
    },
  ]);

  await SettingsModel.create({
    platformName: "منصة CloudSoft",
    platformTagline: "النظام المتكامل للإدارة التعليمية والتجارية",
    currency: "USD",
    defaultLanguage: "ar",
    defaultTheme: "light",
    supportEmail: "support@cloudsoft.dev",
    supportPhone: "+966501234567",
    maintenanceMode: false,
  });

  const categories = await CategoryModel.create([
    { name: "تطوير الويب", slug: "web-development", type: "course", icon: "Code2", color: "#2563eb", description: "دورات React وNext.js وNode.js" },
    { name: "الذكاء الاصطناعي", slug: "ai-ml", type: "course", icon: "Brain", color: "#7c3aed", description: "تعلم الآلة وتطبيقات LLM" },
    { name: "تصميم الواجهات UI/UX", slug: "ui-ux-design", type: "course", icon: "Palette", color: "#ec4899", description: "Figma ونظم التصميم" },
    { name: "كتب البرمجة", slug: "programming-books", type: "book", icon: "BookOpen", color: "#10b981", description: "مراجع هندسة البرمجيات" },
    { name: "كتب الإدارة والأعمال", slug: "business-books", type: "book", icon: "Briefcase", color: "#059669", description: "القيادة وريادة الأعمال" },
    { name: "أجهزة ولوازم تقنية", slug: "tech-gear", type: "product", icon: "Laptop", color: "#f59e0b", description: "لوحات مفاتيح وإكسسوارات المطورين" },
    { name: "قرطاسية ذكية", slug: "smart-stationery", type: "product", icon: "PenTool", color: "#0ea5e9", description: "دفاتر رقمية وأقلام رسم" },
    { name: "حقائب ومستلزمات", slug: "bags-accessories", type: "product", icon: "Backpack", color: "#ef4444", description: "حقائب لابتوب واحترافية" },
  ]);

  const courseCats = categories.filter((c) => c.type === "course");
  const bookCats = categories.filter((c) => c.type === "book");
  const productCats = categories.filter((c) => c.type === "product");

  const teachers = await TeacherModel.create([
    { name: "د. محمد المنصور", email: "instructor@cloudsoft.dev", phone: "0551112201", specialization: "هندسة الويب الحديثة", qualification: "دكتوراه علوم الحاسوب", rating: 4.9, coursesCount: 2, status: "active", bio: "خبرة 12 عاماً في بناء الأنظمة السحابية" },
    { name: "م. ريم العلي", email: "reem.ali@cloudsoft.dev", phone: "0551112202", specialization: "تصميم تجربة المستخدم", qualification: "ماجستير تصميم رقمي", rating: 4.8, coursesCount: 2, status: "active", bio: "مصممة منتجات رقمية معتمدة" },
    { name: "أ. خالد الزعبي", email: "khaled.z@cloudsoft.dev", phone: "0551112203", specialization: "قواعد البيانات MongoDB", qualification: "بكالوريوس هندسة برمجيات", rating: 4.7, coursesCount: 1, status: "active", bio: "معماري بيانات في شركات التقنية" },
    { name: "د. ندى الحسن", email: "nada.h@cloudsoft.dev", phone: "0551112204", specialization: "الذكاء الاصطناعي", qualification: "دكتوراه تعلم الآلة", rating: 5.0, coursesCount: 2, status: "active", bio: "باحثة في معالجة اللغة العربية" },
    { name: "م. حسام الشريف", email: "hussam.s@cloudsoft.dev", phone: "0551112205", specialization: "أمن المعلومات", qualification: "CISSP & OSCP", rating: 4.8, coursesCount: 1, status: "active", bio: "خبير اختبار اختراق وحماية تطبيقات الويب" },
    { name: "م. ليندا كمال", email: "linda.k@cloudsoft.dev", phone: "0551112206", specialization: "تطوير React & TypeScript", qualification: "ماجستير هندسة نظم", rating: 4.9, coursesCount: 1, status: "active", bio: "مهندسة واجهات أمامية أولى" },
    { name: "أ. فادي ناصر", email: "fadi.n@cloudsoft.dev", phone: "0551112207", specialization: "DevOps و Docker", qualification: "AWS Solutions Architect", rating: 4.6, coursesCount: 1, status: "on_leave", bio: "متخصص أتمتة النشر السحابي" },
    { name: "د. سمية بارود", email: "sumaya.b@cloudsoft.dev", phone: "0551112208", specialization: "تحليل البيانات", qualification: "دكتوراه إحصاء تطبيقي", rating: 4.8, coursesCount: 1, status: "active", bio: "مستشارة ذكاء الأعمال" },
    { name: "م. رامي حداد", email: "rami.h@cloudsoft.dev", phone: "0551112209", specialization: "تطوير تطبيقات الجوال", qualification: "بكالوريوس هندسة حاسوب", rating: 4.7, coursesCount: 1, status: "active", bio: "مطور React Native وFlutter" },
    { name: "أ. هالة يوسف", email: "hala.y@cloudsoft.dev", phone: "0551112210", specialization: "إدارة المشاريع الرشيقة", qualification: "PMP & Scrum Master", rating: 4.5, coursesCount: 0, status: "inactive", bio: "مدربة إدارة فرق التطوير" },
  ]);

  const buildLessons = (courseTitle: string) => [
    {
      id: "les-1",
      title: `مدخل ومقدمة في ${courseTitle}`,
      durationMinutes: 20,
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      content: `شرح تمهيدي لخطة العمل والأدوات المطلوبة في ${courseTitle}.`,
      order: 1,
    },
    {
      id: "les-2",
      title: "تهيئة بيئة التطوير وبناء النواة",
      durationMinutes: 35,
      videoUrl: "",
      content: "إعداد المشروع، تثبيت المكتبات الأساسية، وتنظيم المجلدات بمعايير الإنتاج.",
      order: 2,
    },
    {
      id: "les-3",
      title: "التطبيق العملي وبناء الوحدات التفاعلية",
      durationMinutes: 45,
      videoUrl: "",
      content: "تطبيق عملي شامل لربط الواجهة بالبيانات مع أفضل الممارسات الهندسية.",
      order: 3,
    },
    {
      id: "les-4",
      title: "الاختبار والنشر النهائي للمشروع",
      durationMinutes: 30,
      videoUrl: "",
      content: "فحص الأداء، معالجة الأخطاء، ونشر المشروع على السحابة.",
      order: 4,
    },
  ];

  const buildQuiz = (courseTitle: string) => ({
    title: `الاختبار التقييمي — ${courseTitle}`,
    passingScore: 70,
    isRequiredForCertificate: false,
    questions: [
      {
        id: "q-1",
        question: `ما الهدف الهندسي الأساسي من تنظيم الكود في دورة ${courseTitle}؟`,
        options: [
          "فصل المسؤوليات وتسهيل الصيانة والتوسع",
          "تكرار الكود في كل صفحة",
          "الاستغناء عن التحقق من البيانات",
        ],
        correctIndex: 0,
        explanation: "فصل المسؤوليات يقلل الأخطاء ويجعل النظام قابلاً للتوسع.",
      },
      {
        id: "q-2",
        question: "أي أسلوب يضمن أمان وجودة البيانات المتبادلة بين الواجهة والخادم؟",
        options: [
          "تجاهل رسائل الخطأ",
          "التحقق الصارم عبر Zod Schemas المشتركة",
          "تخزين كلمات المرور كنص صريح",
        ],
        correctIndex: 1,
        explanation: "Zod يضمن تطابق الأنواع وقواعد التحقق في الطرفين.",
      },
      {
        id: "q-3",
        question: "ما الفائدة من كتابة اختبارات آلية (Automated Tests) قبل النشر؟",
        options: [
          "زيادة حجم الحزمة فقط",
          "تأخير الإطلاق دون فائدة",
          "اكتشاف الأعطال مبكراً وضمان استقرار التعديلات",
        ],
        correctIndex: 2,
        explanation: "الاختبارات تحمي التطبيق من الأعطال عند أي تحديث مستقبلي.",
      },
    ],
  });

  const courses = await CourseModel.create([
    { title: "احتراف React 19 و TypeScript", description: "بناء تطبيقات ويب متكاملة بمعايير الإنتاج", teacherId: teachers[5]!.id, categoryId: courseCats[0]!.id, price: 149, durationHours: 42, enrolledCount: 38, status: "published", lessons: buildLessons("React 19 و TypeScript"), quiz: buildQuiz("React 19 و TypeScript") },
    { title: "معمارية Next.js و MongoDB", description: "تصميم APIs متقدمة وأنظمة مصادقة آمنة", teacherId: teachers[0]!.id, categoryId: courseCats[0]!.id, price: 179, durationHours: 48, enrolledCount: 31, status: "published", lessons: buildLessons("Next.js و MongoDB"), quiz: buildQuiz("Next.js و MongoDB") },
    { title: "تطبيقات الذكاء الاصطناعي التوليدي", description: "بناء وكلاء أذكياء وربط نماذج اللغة", teacherId: teachers[3]!.id, categoryId: courseCats[1]!.id, price: 199, durationHours: 36, enrolledCount: 44, status: "published", lessons: buildLessons("الذكاء الاصطناعي التوليدي"), quiz: buildQuiz("الذكاء الاصطناعي التوليدي") },
    { title: "أساسيات تصميم الواجهات في Figma", description: "من الفكرة إلى نظام تصميم متكامل", teacherId: teachers[1]!.id, categoryId: courseCats[2]!.id, price: 99, durationHours: 24, enrolledCount: 29, status: "published", lessons: buildLessons("تصميم الواجهات في Figma"), quiz: buildQuiz("تصميم الواجهات في Figma") },
    { title: "أمن تطبيقات الويب الحديث", description: "حماية JWT وXSS وCSRF وإدارة الصلاحيات", teacherId: teachers[4]!.id, categoryId: courseCats[0]!.id, price: 159, durationHours: 30, enrolledCount: 19, status: "published", lessons: buildLessons("أمن تطبيقات الويب"), quiz: buildQuiz("أمن تطبيقات الويب") },
    { title: "تحليل البيانات بـ Python", description: "مقدمة عملية في تحليل البيانات ولوحات القياس", teacherId: teachers[7]!.id, categoryId: courseCats[1]!.id, price: 129, durationHours: 28, enrolledCount: 22, status: "published", lessons: buildLessons("تحليل البيانات بـ Python"), quiz: buildQuiz("تحليل البيانات بـ Python") },
    { title: "إتقان قواعد البيانات NoSQL", description: "الفهارس والتجميع وتحسين الأداء في MongoDB", teacherId: teachers[2]!.id, categoryId: courseCats[0]!.id, price: 119, durationHours: 20, enrolledCount: 25, status: "completed", lessons: buildLessons("قواعد البيانات NoSQL"), quiz: buildQuiz("قواعد البيانات NoSQL") },
    { title: "بناء نظم التصميم بـ Tailwind و Radix", description: "تصميم مكونات وصول شاملة تدعم RTL", teacherId: teachers[1]!.id, categoryId: courseCats[2]!.id, price: 89, durationHours: 18, enrolledCount: 16, status: "published", lessons: buildLessons("Tailwind و Radix"), quiz: buildQuiz("Tailwind و Radix") },
    { title: "نشر التطبيقات عبر Docker و Turborepo", description: "CI/CD وإدارة حزم Monorepo باحتراف", teacherId: teachers[6]!.id, categoryId: courseCats[0]!.id, price: 139, durationHours: 26, enrolledCount: 14, status: "draft", lessons: buildLessons("Docker و Turborepo"), quiz: buildQuiz("Docker و Turborepo") },
    { title: "تطوير تطبيقات الهواتف الذكية", description: "رحلة متكاملة لبناء تطبيقات سريعة", teacherId: teachers[8]!.id, categoryId: courseCats[0]!.id, price: 169, durationHours: 40, enrolledCount: 21, status: "published", lessons: buildLessons("تطوير تطبيقات الهواتف"), quiz: buildQuiz("تطوير تطبيقات الهواتف") },
    { title: "تعلم الآلة التطبيقي للمبرمجين", description: "نماذج التنبؤ والتصنيف خطوة بخطوة", teacherId: teachers[3]!.id, categoryId: courseCats[1]!.id, price: 189, durationHours: 38, enrolledCount: 27, status: "published", lessons: buildLessons("تعلم الآلة"), quiz: buildQuiz("تعلم الآلة") },
    { title: "مبادئ تجربة المستخدم للتطبيقات العربية", description: "تحسين تدفق المستخدم والكتابة التفاعلية", teacherId: teachers[1]!.id, categoryId: courseCats[2]!.id, price: 79, durationHours: 15, enrolledCount: 33, status: "completed", lessons: buildLessons("تجربة المستخدم"), quiz: buildQuiz("تجربة المستخدم") },
  ]);

  const createdStudents = await StudentModel.create(
    STUDENT_NAMES.map((name, i) => {
      const course = courses[i % courses.length]!;
      const status = i % 7 === 0 ? "suspended" : i % 5 === 0 ? "graduated" : "active";
      return {
        studentCode: `STD-${1001 + i}`,
        name,
        email: i === 0 ? "student@cloudsoft.dev" : `student${i + 1}@cloudsoft.dev`,
        phone: `050${String(1000000 + i * 3719).slice(0, 7)}`,
        courseId: course.id,
        courseName: course.title,
        status,
        avatar: "/images/avatar.png",
        notes: "طالب منتظم في الحضور وتسليم المشاريع العملية.",
        totalPaid: course.price,
        enrolledAt: new Date(Date.now() - i * 4 * 24 * 60 * 60 * 1000),
      };
    })
  );

  await EnrollmentModel.create([
    {
      studentId: createdStudents[0]!._id,
      studentEmail: "student@cloudsoft.dev",
      courseId: courses[0]!._id,
      completedLessonIds: ["les-1", "les-2", "les-3", "les-4"],
      progressPercent: 100,
      status: "completed",
      enrolledAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      studentId: createdStudents[0]!._id,
      studentEmail: "student@cloudsoft.dev",
      courseId: courses[1]!._id,
      completedLessonIds: ["les-1", "les-2"],
      progressPercent: 50,
      status: "active",
      enrolledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      studentId: createdStudents[1]!._id,
      studentEmail: "student2@cloudsoft.dev",
      courseId: courses[1]!._id,
      completedLessonIds: ["les-1", "les-2", "les-3"],
      progressPercent: 75,
      status: "active",
      enrolledAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
  ]);

  await CertificateModel.create({
    certificateCode: "CERT-2026-CS1001",
    studentName: "أحمد محمد الراشد",
    studentEmail: "student@cloudsoft.dev",
    courseId: courses[0]!._id,
    courseTitle: courses[0]!.title,
    instructorName: teachers[5]!.name,
    issuedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  });

  await BookModel.create(
    Array.from({ length: 15 }, (_, i) => ({
      title: [
        "الدليل العملي لهندسة البرمجيات",
        "إتقان TypeScript في المشاريع الكبرى",
        "أساسيات الخوارزميات وهياكل البيانات",
        "معمارية React الحديثة",
        "فن تصميم قواعد البيانات السحابية",
        "الذكاء الاصطناعي من الصفر للاحتراف",
        "تصميم واجهات المستخدم العربية",
        "أمن تطبيقات الويب والـ APIs",
        "إدارة المنتجات الرقمية الناجحة",
        "اختبار البرمجيات وضمان الجودة",
        "بناء الأنظمة الموزعة",
        "مقدمة في الحوسبة السحابية",
        "دليل المطور لبناء SaaS",
        "أسرار الأداء الفائق في الويب",
        "ريادة الأعمال التقنية في العالم العربي",
      ][i]!,
      author: teachers[i % teachers.length]!.name,
      isbn: `978-603-${10000 + i}`,
      categoryId: bookCats[i % bookCats.length]!.id,
      price: 25 + (i % 6) * 8,
      stock: i % 4 === 0 ? 4 : 18 + i,
      format: i % 3 === 0 ? "digital" : i % 3 === 1 ? "physical" : "both",
      previewUrl: "https://example.com/book-preview.pdf",
      description: "كتاب تقني شامل مزود بأمثلة عملية وتمارين محلولة.",
    }))
  );

  await ProductModel.create(
    Array.from({ length: 20 }, (_, i) => ({
      name: [
        "لوحة مفاتيح ميكانيكية لاسلكية",
        "ماوس احترافي مريح لليد",
        "حامل لابتوب ألمنيوم قابل للتعديل",
        "سماعة عازلة للضوضاء للمطورين",
        "حقيبة ظهر مقاومة للماء 16 بوصة",
        "دفتر ملاحظات ذكي قابل لإعادة الاستخدام",
        "مصباح شاشة LED لحماية العين",
        "موزع USB-C متعدد المنافذ 8 في 1",
        "ميكروفون USB احترافي للبث والدروس",
        "كاميرا ويب Full HD للاجتماعات",
        "لوحة مكتب جلدية مضادة للانزلاق",
        "قلم رقمي للأجهزة اللوحية",
        "شاحن سريع GaN بقدرة 100 واط",
        "نظارة حماية من الضوء الأزرق",
        "كابل شحن مغناطيسي فائق السرعة",
        "حافظة أقراص SSD مضادة للصدمات",
        "مسند معصم مريح للوحة المفاتيح",
        "مروحة تبريد صامتة للحاسوب المحمول",
        "بطاقة ذاكرة عالية السرعة 256GB",
        "عدة تنظيف شاشات احترافية",
      ][i]!,
      sku: `PRD-${202600 + i}`,
      categoryId: productCats[i % productCats.length]!.id,
      price: 30 + i * 7,
      discountPercent: i % 4 === 0 ? 15 : 0,
      stock: i % 5 === 0 ? 3 : 15 + i * 2,
      lowStockThreshold: 5,
      description: "منتج عالي الجودة مخصص لبيئة العمل والدراسة الحديثة.",
      isAvailable: true,
    }))
  );

  const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
  const payments = ["card", "cash_on_delivery", "bank_transfer"] as const;

  await OrderModel.create(
    Array.from({ length: 20 }, (_, i) => {
      const qty = (i % 3) + 1;
      const unitPrice = 45 + i * 10;
      const total = qty * unitPrice;
      const st = statuses[i % statuses.length]!;
      return {
        orderNumber: `ORD-${5001 + i}`,
        customerName: STUDENT_NAMES[i % STUDENT_NAMES.length]!,
        customerEmail:
          i < 3 ? "student@cloudsoft.dev" : `customer${i + 1}@cloudsoft.dev`,
        customerPhone: `055${String(2000000 + i * 4123).slice(0, 7)}`,
        shippingAddress: "الرياض، حي الملقا، طريق أنس بن مالك",
        items: [
          {
            itemType: i % 2 === 0 ? "product" : "book",
            title: i % 2 === 0 ? "لوحة مفاتيح ميكانيكية لاسلكية" : "الدليل العملي لهندسة البرمجيات",
            quantity: qty,
            unitPrice,
          },
        ],
        subtotalAmount: total,
        discountAmount: 0,
        couponCode: "",
        totalAmount: total,
        paymentMethod: payments[i % payments.length]!,
        paymentStatus: st === "delivered" || st === "shipped" ? "paid" : st === "cancelled" ? "refunded" : "pending",
        status: st,
        notes: "توصيل سريع خلال أوقات الدوام الرسمي",
        createdAt: new Date(Date.now() - i * 3 * 24 * 60 * 60 * 1000),
      };
    })
  );

  await CouponModel.create([
    {
      code: "WELCOME20",
      description: "خصم ترحيبي بنسبة 20% للطلاب الجدد على كافة الطلبات",
      type: "percentage",
      value: 20,
      minOrderAmount: 30,
      maxDiscount: 80,
      usageLimit: 500,
      usedCount: 12,
      isActive: true,
    },
    {
      code: "CLOUDSOFT15",
      description: "خصم ثابت بقيمة $15 عند الشراء بقيمة $60 فأكثر",
      type: "fixed",
      value: 15,
      minOrderAmount: 60,
      maxDiscount: 0,
      usageLimit: 200,
      usedCount: 5,
      isActive: true,
    },
    {
      code: "STUDENT10",
      description: "خصم 10% طوال العام لحاملي البريد الأكاديمي",
      type: "percentage",
      value: 10,
      minOrderAmount: 0,
      maxDiscount: 50,
      usageLimit: 0,
      usedCount: 28,
      isActive: true,
    },
  ]);

  await LessonQuestionModel.create([
    {
      courseId: courses[1]!._id,
      lessonId: "les-1",
      authorName: "أحمد محمد الراشد",
      authorEmail: "student@cloudsoft.dev",
      question: "هل نستخدم الاتصال المشترك في globalThis لـ MongoDB داخل Next.js Serverless؟",
      isResolved: true,
      replies: [
        {
          id: "rep-1",
          authorName: "د. محمد المنصور",
          authorRole: "instructor",
          body: "نعم بالتأكيد، تخزين الاتصال في globalThis يمنع فتح اتصالات متكررة أثناء التطوير أو إعادة استدعاء الدوال السحابية.",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
      ],
    },
    {
      courseId: courses[1]!._id,
      lessonId: "les-2",
      authorName: "سارة خالد العتيبي",
      authorEmail: "student2@cloudsoft.dev",
      question: "أين نضع مخططات التحقق المشتركة بين الباك والفرونت في بنية Monorepo؟",
      isResolved: false,
      replies: [],
    },
  ]);

  await NotificationModel.create([
    { title: "تسجيل طالب جديد", message: "انضم الطالب أحمد محمد الراشد إلى دورة React 19", type: "success", channel: "system", isRead: false, link: "/students" },
    { title: "تنبيه انخفاض المخزون", message: "المنتج لوحة مفاتيح ميكانيكية وصل للحد الأدنى (3 قطع)", type: "warning", channel: "alert", isRead: false, link: "/products" },
    { title: "طلب شحن جديد #ORD-5001", message: "تم استلام طلب جديد بقيمة $135 بانتظار المراجعة", type: "info", channel: "system", isRead: false, link: "/orders" },
    { title: "رسالة من مدرس", message: "أرسلت م. ريم العلي تحديثاً لمنهج تصميم الواجهات", type: "message", channel: "message", isRead: false, link: "/teachers" },
    { title: "بريد وارد من عميل", message: "استفسار حول شحن الكتب الدراسية للجامعات", type: "info", channel: "email", isRead: false, link: "/orders" },
    { title: "اكتمال دورة تدريبية", message: "أتمت مجموعة فبراير دورة قواعد البيانات NoSQL بنجاح", type: "success", channel: "system", isRead: true, link: "/courses" },
  ]);

  await AuditLogModel.create([
    { action: "تهيئة النظام وملء البيانات الأولية", entityType: "system", entityName: "CloudSoft Pro", actorId: adminUser?.id, actorName: adminUser?.name ?? "النظام" },
    { action: "إضافة دورة تدريبية جديدة", entityType: "course", entityName: "احتراف React 19 و TypeScript", actorId: adminUser?.id, actorName: adminUser?.name ?? "النظام" },
    { action: "اعتماد شحنة رقم ORD-5003", entityType: "order", entityName: "ORD-5003", actorId: adminUser?.id, actorName: adminUser?.name ?? "النظام" },
    { action: "تسجيل طالب جديد", entityType: "student", entityName: "أحمد محمد الراشد", actorId: adminUser?.id, actorName: adminUser?.name ?? "النظام" },
  ]);

  console.log("Database seeded successfully!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
