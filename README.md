# Academic-educational-platform (منصة CloudSoft Pro)

منصة تعليمية وتجارية متكاملة (**Full-Stack Enterprise Monorepo**) مبنية باستخدام **React 19 + Vite + TypeScript + Tailwind CSS v4** في الواجهة الأمامية، و**Next.js App Router API + MongoDB + Mongoose** في الخلفية، مع حزمة عقود وتحقق مشتركة (`@repo/shared`) عبر **Zod**.

## البنية المعمارية للمشروع

```text
.
├── packages/
│   └── shared/          # مخططات Zod، أنواع TypeScript، والثوابت المشتركة (RBAC & Nav)
├── apps/
│   ├── backend/         # Next.js API + MongoDB (Layered Architecture: models, repositories, services, middlewares)
│   └── frontend/        # React 19 + Vite (Feature-Based Architecture + RTL + Dark/Light Mode + i18n)
├── pnpm-workspace.yaml
└── turbo.json
```

## الصفحات والميزات المتوفرة

1. **تسجيل الدخول (`/login`)**: مصادقة JWT (Access Token + HttpOnly Refresh Token Rotation) مع تعبئة سريعة للحساب التجريبي.
2. **لوحة الإحصائيات (`/dashboard`)**: 4 بطاقات مؤشرات KPI عالية التباين + رسوم بيانية تفاعلية (`Recharts`) + سجل آخر النشاطات (`AuditLog`).
3. **إدارة الطلاب (`/students`)**: جدول تفاعلي (`TanStack Table`) + إضافة/تعديل/تفاصيل/حذف/حذف جماعي + رفع الصور (`react-dropzone`) + تصدير CSV/Excel ونسخ وطباعة.
4. **إدارة المدرسين (`/teachers`)**: CRUD كامل + بطاقة الملف التفصيلي + فلترة الحالة.
5. **إدارة الدورات (`/courses`)**: ربط الدورات بالمدرسين والتصنيفات.
6. **الكتب الدراسية (`/books`)**: إدارة الكتب الورقية والرقمية (`ISBN`، المخزون، رابط معاينة PDF).
7. **المنتجات (`/products`)**: إدارة `SKU` والخصومات وتنبيهات انخفاض المخزون (`Low Stock`).
8. **التصنيفات (`/categories`)**: تصنيفات الدورات والكتب والمنتجات مع الـ Slug التلقائي واللون.
9. **الشحنات والطلبات (`/orders`)**: إنشاء الطلبات وتغيير حالة الشحن مباشرة من الجدول.
10. **الإشعارات (`/notifications`)**: تنبيهات ورسائل حية متصلة بعداد الهيدر.
11. **الإعدادات والصلاحيات (`/settings`)**: تعديل الملف الشخصي، كلمة المرور، إعدادات المنصة، ومصفوفة الصلاحيات (`RBAC`).

---

## متطلبات التشغيل والإعداد

### 1. تثبيت الحزم
```bash
pnpm install
```

### 2. إعداد متغيرات البيئة (`.env`)
انسخ ملف `.env.example` إلى:
- `apps/backend/.env`
- `apps/frontend/.env`

**مثال لـ `apps/backend/.env`:**
```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/cloudsoft_pro?retryWrites=true&w=majority
JWT_ACCESS_SECRET=your_super_secure_access_secret_minimum_32_characters
JWT_REFRESH_SECRET=your_super_secure_refresh_secret_minimum_32_characters
```

*(اختياري للإنتاج: يمكنك إضافة مفاتيح `CLOUDINARY_*` أو `S3_*`، و`UPSTASH_REDIS_REST_*`، و`RESEND_API_KEY`، و`SENTRY_DSN` في نفس الملف).*

### 3. تعبئة قاعدة البيانات بالبيانات الأولية (Seed)
```bash
pnpm seed
```

### 4. تشغيل المشروع (الباك إند + الفرونت إند معاً)
```bash
pnpm dev
```
- واجهة المستخدم (Frontend): `http://localhost:5173`
- خادم الـ API (Backend): `http://localhost:4000`
- توثيق الـ API التفاعلي (Scalar / OpenAPI): `http://localhost:4000/api/docs`

### بيانات الدخول التجريبية (بعد تشغيل `pnpm seed`)
- **المدير العام (Admin):** `admin@cloudsoft.dev` / `Admin@123456`
- **مدير العمليات (Manager):** `manager@cloudsoft.dev` / `Manager@123456`
- **حساب طالب (Student Portal):** `student@cloudsoft.dev` / `Student@123456`

---

## أوامر الفحص والاختبار

```bash
pnpm typecheck   # فحص أنواع TypeScript عبر كل الحزم
pnpm lint        # فحص جودة الكود (oxlint + tsc)
pnpm test        # تشغيل اختبارات Backend (mongodb-memory-server) وFrontend (Vitest)
pnpm build       # بناء الإنتاج الكامل عبر Turborepo
```
