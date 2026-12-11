import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, MailOpen } from "lucide-react";
import { notify } from "@/components/ToastNotification";
import type { NotificationDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/textarea";

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [channel, setChannel] = useState("all");
  const [filterRead, setFilterRead] = useState("all");

  const { data, isLoading } = useResourceList<NotificationDTO>(
    "notifications",
    "/notifications",
    {
      page: 1,
      limit: 50,
      channel,
      ...(filterRead !== "all" ? { isRead: filterRead } : {}),
    }
  );

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      notify.success("تم تحديد الإشعار كمقروء");
    },
  });

  const markAllMutation = useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/read-all");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      notify.success("تم تحديد جميع الإشعارات كمقروءة");
    },
  });

  const items = data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="الإشعارات والرسائل"
        description="متابعة التنبيهات الفورية ورسائل النظام وإشعارات المخزون"
        actions={
          <Button
            variant="outline"
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
          >
            <CheckCheck className="h-4 w-4" />
            تحديد الكل كمقروء
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <Select value={channel} onValueChange={setChannel}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل القنوات</SelectItem>
            <SelectItem value="system">النظام</SelectItem>
            <SelectItem value="alert">تنبيهات</SelectItem>
            <SelectItem value="message">رسائل</SelectItem>
            <SelectItem value="email">بريد إلكتروني</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterRead} onValueChange={setFilterRead}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">الكل</SelectItem>
            <SelectItem value="false">غير المقروءة</SelectItem>
            <SelectItem value="true">المقروءة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="لا توجد إشعارات"
          description="أنت مطّلع على كل التحديثات الحالية."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className={
                item.isRead
                  ? "opacity-75"
                  : "border-primary/40 bg-primary/[0.03]"
              }
            >
              <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-foreground">{item.title}</h3>
                      {!item.isRead ? <Badge variant="default">جديد</Badge> : null}
                      <Badge variant="secondary">{item.channel}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString("ar-EG")}
                    </p>
                  </div>
                </div>

                {!item.isRead ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => markReadMutation.mutate(item.id)}
                  >
                    <MailOpen className="h-4 w-4" />
                    تحديد كمقروء
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
