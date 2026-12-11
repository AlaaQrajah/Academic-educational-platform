import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <h1 className="text-6xl font-extrabold text-primary">404</h1>
      <h2 className="text-2xl font-bold text-foreground">الصفحة غير موجودة</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        الرابط الذي تحاول الوصول إليه غير متوفر أو تم نقله.
      </p>
      <Button asChild>
        <Link to="/dashboard">العودة إلى لوحة التحكم</Link>
      </Button>
    </div>
  );
}
