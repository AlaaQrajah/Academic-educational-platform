export const ROLES = ["admin", "manager", "instructor", "staff", "student"] as const;
export type Role = (typeof ROLES)[number];

export const STUDENT_STATUSES = ["active", "suspended", "graduated"] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

export const TEACHER_STATUSES = ["active", "on_leave", "inactive"] as const;
export type TeacherStatus = (typeof TEACHER_STATUSES)[number];

export const COURSE_STATUSES = ["draft", "published", "completed"] as const;
export type CourseStatus = (typeof COURSE_STATUSES)[number];

export const BOOK_FORMATS = ["physical", "digital", "both"] as const;
export type BookFormat = (typeof BOOK_FORMATS)[number];

export const CATEGORY_TYPES = ["course", "book", "product"] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number];

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["card", "cash_on_delivery", "bank_transfer"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const COUPON_TYPES = ["percentage", "fixed"] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

export const NOTIFICATION_TYPES = ["info", "success", "warning", "error", "message"] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const CURRENCIES = ["USD", "SAR", "AED", "JOD", "EGP"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  admin: ["*"],
  manager: [
    "dashboard:read",
    "students:manage",
    "teachers:manage",
    "courses:manage",
    "books:manage",
    "products:manage",
    "categories:manage",
    "orders:manage",
    "coupons:manage",
    "notifications:read",
    "audit:read",
    "settings:read",
  ],
  instructor: [
    "instructor:portal",
    "courses:manage",
    "students:read",
    "books:read",
    "notifications:read",
  ],
  staff: [
    "dashboard:read",
    "products:manage",
    "categories:read",
    "orders:manage",
    "notifications:read",
  ],
  student: [
    "student:portal",
    "courses:read",
    "books:read",
    "products:read",
    "categories:read",
    "orders:read",
    "notifications:read",
  ],
};

export interface NavItemConfig {
  id: string;
  path: string;
  labelAr: string;
  labelEn: string;
  icon: string;
  permission?: string;
}

export const SIDEBAR_NAV_ITEMS: NavItemConfig[] = [
  {
    id: "dashboard",
    path: "/dashboard",
    labelAr: "الصفحة الرئيسية",
    labelEn: "Dashboard",
    icon: "LayoutDashboard",
  },
  {
    id: "categories",
    path: "/categories",
    labelAr: "تصنيفات المنتجات",
    labelEn: "Categories",
    icon: "Layers",
  },
  {
    id: "products",
    path: "/products",
    labelAr: "المنتجات",
    labelEn: "Products",
    icon: "Package",
  },
  {
    id: "books",
    path: "/books",
    labelAr: "الكتب الدراسية",
    labelEn: "Books",
    icon: "BookOpen",
  },
  {
    id: "courses",
    path: "/courses",
    labelAr: "الدورات التدريبية",
    labelEn: "Courses",
    icon: "GraduationCap",
  },
  {
    id: "students",
    path: "/students",
    labelAr: "كافة الطلاب",
    labelEn: "Students",
    icon: "Users",
  },
  {
    id: "teachers",
    path: "/teachers",
    labelAr: "المدرسين",
    labelEn: "Teachers",
    icon: "UserCheck",
  },
  {
    id: "orders",
    path: "/orders",
    labelAr: "الشحنات والطلبات",
    labelEn: "Orders",
    icon: "Truck",
  },
  {
    id: "coupons",
    path: "/coupons",
    labelAr: "كوبونات الخصم",
    labelEn: "Coupons",
    icon: "TicketPercent",
  },
  {
    id: "notifications",
    path: "/notifications",
    labelAr: "الإشعارات والرسائل",
    labelEn: "Notifications",
    icon: "Bell",
  },
  {
    id: "users",
    path: "/users",
    labelAr: "المستخدمين والأدوار",
    labelEn: "Users & Roles",
    icon: "ShieldCheck",
    permission: "users:manage",
  },
  {
    id: "audit-logs",
    path: "/audit-logs",
    labelAr: "سجل التدقيق",
    labelEn: "Audit Logs",
    icon: "History",
    permission: "audit:read",
  },
  {
    id: "settings",
    path: "/settings",
    labelAr: "الإعدادات والصلاحيات",
    labelEn: "Settings",
    icon: "Settings",
  },
];

export const STUDENT_NAV_ITEMS: NavItemConfig[] = [
  {
    id: "student-overview",
    path: "/student/overview",
    labelAr: "بوابة الطالب",
    labelEn: "Student Home",
    icon: "LayoutDashboard",
  },
  {
    id: "student-courses",
    path: "/student/courses",
    labelAr: "الدورات التدريبية",
    labelEn: "Courses",
    icon: "GraduationCap",
  },
  {
    id: "student-certificates",
    path: "/student/certificates",
    labelAr: "شهاداتي",
    labelEn: "Certificates",
    icon: "Award",
  },
  {
    id: "student-books",
    path: "/student/books",
    labelAr: "الكتب الدراسية",
    labelEn: "Books Library",
    icon: "BookOpen",
  },
  {
    id: "student-store",
    path: "/student/store",
    labelAr: "متجر المنتجات",
    labelEn: "Store",
    icon: "Package",
  },
  {
    id: "student-orders",
    path: "/student/orders",
    labelAr: "طلباتي وشحناتي",
    labelEn: "My Orders",
    icon: "Truck",
  },
  {
    id: "student-notifications",
    path: "/student/notifications",
    labelAr: "الإشعارات والرسائل",
    labelEn: "Notifications",
    icon: "Bell",
  },
  {
    id: "student-profile",
    path: "/student/profile",
    labelAr: "ملفي الشخصي",
    labelEn: "My Profile",
    icon: "Settings",
  },
];

export const INSTRUCTOR_NAV_ITEMS: NavItemConfig[] = [
  {
    id: "instructor-overview",
    path: "/instructor/overview",
    labelAr: "بوابة المدرس",
    labelEn: "Instructor Home",
    icon: "LayoutDashboard",
  },
  {
    id: "instructor-courses",
    path: "/instructor/courses",
    labelAr: "دوراتي والدروس",
    labelEn: "My Courses",
    icon: "GraduationCap",
  },
  {
    id: "instructor-students",
    path: "/instructor/students",
    labelAr: "طلاب دوراتي",
    labelEn: "My Students",
    icon: "Users",
  },
  {
    id: "instructor-notifications",
    path: "/instructor/notifications",
    labelAr: "الإشعارات",
    labelEn: "Notifications",
    icon: "Bell",
  },
  {
    id: "instructor-profile",
    path: "/instructor/profile",
    labelAr: "ملفي الشخصي",
    labelEn: "My Profile",
    icon: "Settings",
  },
];
