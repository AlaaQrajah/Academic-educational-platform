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

1. **صفحة الهبوط التعريفية (`/`)**: واجهة عامة تعرض الإحصائيات الحية وأبرز الدورات والشهادات (`/verify/:code`).
2. **تسجيل الدخول والمصادقة الثنائية (`/login`, `/settings`)**: مصادقة JWT + Rotation + تفعيل 2FA/TOTP بـ QR Code عبر تطبيقات المصادقة + استعادة كلمة المرور.
3. **لوحة الإحصائيات (`/dashboard`)**: 4 بطاقات مؤشرات KPI عالية التباين + رسوم بيانية تفاعلية (`Recharts`) + سجل آخر النشاطات (`AuditLog`) مدعومة بكاش Redis/Memory.
4. **إدارة الطلاب (`/students`)**: جدول تفاعلي (`TanStack Table`) + استيراد جماعي CSV/Excel + تصدير ونسخ وطباعة + رفع صور مضغوطة بـ `sharp`/Cloudinary.
5. **إدارة المدرسين (`/teachers`) وبوابة المدرس (`/instructor/*`)**: CRUD كامل + إدارة الدروس والاختبارات والرد على أسئلة الطلاب.
6. **إدارة الدورات (`/courses`) وبوابة الطالب (`/student/*`)**: دروس مرئية + اختبارات تفاعلية وتصحيح تلقائي + نقاشات وأسئلة الدرس (`Lesson Q&A`) + شهادات تلقائية برمز QR.
7. **الكتب الدراسية (`/books`) والمنتجات (`/products`)**: إدارة الكتب والمخزون والاستيراد الجماعي CSV/Excel وتنبيهات انخفاض المخزون.
8. **التصنيفات (`/categories`) وكوبونات الخصم (`/coupons`)**: إدارة التصنيفات وأكواد الخصم (`WELCOME20`, `CLOUDSOFT15`, `STUDENT10`).
9. **الشحنات والطلبات (`/orders`) والدفع الإلكتروني (`/payment/sandbox`)**: فواتير PDF برمز QR + دعم Stripe Checkout وبوابة CloudSoft Pay التجريبية مع Webhook.
10. **المستخدمون (`/users`)، سجل التدقيق (`/audit-logs`)، الإشعارات (`/notifications`)، والإعدادات (`/settings`)**.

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
- **المدرس (Instructor):** `instructor@cloudsoft.dev` / `Instructor@123456`
- **حساب طالب (Student Portal):** `student@cloudsoft.dev` / `Student@123456`

---

## أوامر الفحص والاختبار

```bash
pnpm typecheck   # فحص أنواع TypeScript عبر كل الحزم
pnpm lint        # فحص جودة الكود (oxlint + tsc)
pnpm test        # تشغيل اختبارات Vitest للواجهة الأمامية والخلفية
pnpm test:e2e    # تشغيل اختبارات Playwright End-to-End
pnpm build       # بناء الإنتاج الكامل عبر Turborepo
```
