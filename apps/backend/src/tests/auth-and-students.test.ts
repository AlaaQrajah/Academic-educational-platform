import { describe, expect, it } from "vitest";
import { authService } from "@/services/auth.service";
import { studentService } from "@/services/crud.service";

describe("Backend Integration Tests", () => {
  it("registers, logs in, and rotates refresh tokens cleanly", async () => {
    const reg = await authService.register({
      name: "علاء قراجة",
      email: "testadmin@cloudsoft.dev",
      password: "Password@123",
      role: "admin",
    });

    expect(reg.user.email).toBe("testadmin@cloudsoft.dev");
    expect(reg.accessToken).toBeTruthy();
    expect(reg.refreshToken).toBeTruthy();

    const refreshed = await authService.refresh(reg.refreshToken);
    expect(refreshed.accessToken).toBeTruthy();
    expect(refreshed.refreshToken).not.toBe(reg.refreshToken);

    await expect(authService.refresh(reg.refreshToken)).rejects.toThrow();
  });

  it("creates, searches, updates, and deletes students", async () => {
    const created = (await studentService.create({
      studentCode: "STD-9001",
      name: "سارة العتيبي",
      email: "sara@cloudsoft.dev",
      phone: "0509988776",
      courseName: "React 19",
      status: "active",
      totalPaid: 150,
    })) as unknown as { id: string; name: string };

    expect(created.name).toBe("سارة العتيبي");

    const list = await studentService.list({
      page: 1,
      limit: 10,
      search: "سارة",
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    expect(list.meta.total).toBe(1);

    const updated = (await studentService.update(created.id, {
      status: "graduated",
    })) as unknown as { status: string };
    expect(updated.status).toBe("graduated");

    await studentService.remove(created.id);
    const afterDelete = await studentService.list({
      page: 1,
      limit: 10,
      search: "",
      sortBy: "createdAt",
      sortOrder: "desc",
    });
    expect(afterDelete.meta.total).toBe(0);
  });
});
