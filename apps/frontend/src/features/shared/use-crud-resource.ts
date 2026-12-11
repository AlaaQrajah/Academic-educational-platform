import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/components/ToastNotification";
import type { PaginationMeta } from "@repo/shared";
import { api } from "@/lib/axios";

export function useResourceList<T>(
  key: string,
  endpoint: string,
  params: Record<string, string | number | boolean | undefined>
) {
  return useQuery({
    queryKey: [key, params],
    queryFn: async () => {
      const res = await api.get<{ data: T[]; meta: PaginationMeta }>(endpoint, {
        params,
      });
      return res.data;
    },
  });
}

export function useResourceMutations<TCreate = unknown, TUpdate = unknown>(
  key: string,
  endpoint: string
) {
  const queryClient = useQueryClient();

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [key] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
  };

  const getErrMsg = (err: unknown, fallback: string) => {
    const e = err as { response?: { data?: { message?: string } } };
    return e?.response?.data?.message || fallback;
  };

  const createMutation = useMutation({
    mutationFn: async (payload: TCreate) => {
      const res = await api.post(endpoint, payload);
      return res.data;
    },
    onSuccess: async () => {
      await invalidate();
      notify.success("تمت الإضافة بنجاح");
    },
    onError: (err) => notify.error(getErrMsg(err, "فشل في الإضافة")),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: TUpdate }) => {
      const res = await api.patch(`${endpoint}/${id}`, data);
      return res.data;
    },
    onSuccess: async () => {
      await invalidate();
      notify.success("تم التحديث بنجاح");
    },
    onError: (err) => notify.error(getErrMsg(err, "فشل في التحديث")),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`${endpoint}/${id}`);
      return res.data;
    },
    onSuccess: async () => {
      await invalidate();
      notify.success("تم الحذف بنجاح");
    },
    onError: (err) => notify.error(getErrMsg(err, "فشل في الحذف")),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await api.delete(endpoint, { data: { ids } });
      return res.data;
    },
    onSuccess: async () => {
      await invalidate();
      notify.success("تم حذف العناصر المحددة بنجاح");
    },
    onError: (err) => notify.error(getErrMsg(err, "فشل في الحذف الجماعي")),
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
    bulkDeleteMutation,
  };
}
