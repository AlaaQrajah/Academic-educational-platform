import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import {
  ProtectedRoute,
} from "@/features/auth/ProtectedRoute";
import { Skeleton } from "@/components/ui/textarea";

const LandingPage = lazy(() => import("@/pages/LandingPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));
const VerifyCertificatePage = lazy(() => import("@/pages/VerifyCertificatePage"));
const PaymentSandboxPage = lazy(() => import("@/pages/payment/PaymentSandboxPage"));

const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));
const StudentsPage = lazy(() => import("@/pages/students/StudentsPage"));
const TeachersPage = lazy(() => import("@/pages/teachers/TeachersPage"));
const CoursesPage = lazy(() => import("@/pages/courses/CoursesPage"));
const BooksPage = lazy(() => import("@/pages/books/BooksPage"));
const ProductsPage = lazy(() => import("@/pages/products/ProductsPage"));
const CategoriesPage = lazy(() => import("@/pages/categories/CategoriesPage"));
const OrdersPage = lazy(() => import("@/pages/orders/OrdersPage"));
const CouponsPage = lazy(() => import("@/pages/coupons/CouponsPage"));
const NotificationsPage = lazy(
  () => import("@/pages/notifications/NotificationsPage")
);
const UsersPage = lazy(() => import("@/pages/users/UsersPage"));
const AuditLogsPage = lazy(() => import("@/pages/audit-logs/AuditLogsPage"));
const SettingsPage = lazy(() => import("@/pages/settings/SettingsPage"));

const StudentOverviewPage = lazy(
  () => import("@/pages/student-portal/StudentOverviewPage")
);
const StudentCoursesPage = lazy(
  () => import("@/pages/student-portal/StudentCoursesPage")
);
const StudentCoursePlayerPage = lazy(
  () => import("@/pages/student-portal/StudentCoursePlayerPage")
);
const StudentCertificatesPage = lazy(
  () => import("@/pages/student-portal/StudentCertificatesPage")
);
const StudentBooksPage = lazy(
  () => import("@/pages/student-portal/StudentBooksPage")
);
const StudentStorePage = lazy(
  () => import("@/pages/student-portal/StudentStorePage")
);
const StudentOrdersPage = lazy(
  () => import("@/pages/student-portal/StudentOrdersPage")
);
const StudentProfilePage = lazy(
  () => import("@/pages/student-portal/StudentProfilePage")
);

const InstructorOverviewPage = lazy(
  () => import("@/pages/instructor-portal/InstructorOverviewPage")
);
const InstructorCoursesPage = lazy(
  () => import("@/pages/instructor-portal/InstructorCoursesPage")
);
const InstructorStudentsPage = lazy(
  () => import("@/pages/instructor-portal/InstructorStudentsPage")
);

const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function PageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-80 w-full" />
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Public Marketing Landing Page & Certificate Verification */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/verify" element={<VerifyCertificatePage />} />
        <Route path="/verify/:code" element={<VerifyCertificatePage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/payment/sandbox" element={<PaymentSandboxPage />} />
        </Route>

        {/* Staff & Admin Routes */}
        <Route
          element={<ProtectedRoute allowedRoles={["admin", "manager", "staff"]} />}
        >
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/coupons" element={<CouponsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Instructor Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/instructor/overview" element={<InstructorOverviewPage />} />
            <Route path="/instructor/courses" element={<InstructorCoursesPage />} />
            <Route path="/instructor/students" element={<InstructorStudentsPage />} />
            <Route path="/instructor/notifications" element={<NotificationsPage />} />
            <Route path="/instructor/profile" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Student Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/student/overview" element={<StudentOverviewPage />} />
            <Route path="/student/courses" element={<StudentCoursesPage />} />
            <Route
              path="/student/courses/:courseId/learn"
              element={<StudentCoursePlayerPage />}
            />
            <Route
              path="/student/certificates"
              element={<StudentCertificatesPage />}
            />
            <Route path="/student/books" element={<StudentBooksPage />} />
            <Route path="/student/store" element={<StudentStorePage />} />
            <Route path="/student/orders" element={<StudentOrdersPage />} />
            <Route
              path="/student/notifications"
              element={<NotificationsPage />}
            />
            <Route path="/student/profile" element={<StudentProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
