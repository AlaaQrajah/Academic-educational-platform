import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginPage from "@/pages/auth/LoginPage";
import LandingPage from "@/pages/LandingPage";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { parseCsvText } from "@/lib/import";

describe("Frontend UI Tests", () => {
  it("renders LandingPage hero section and navigation links", () => {
    const qc = new QueryClient();
    render(
      <MemoryRouter>
        <QueryClientProvider client={qc}>
          <LandingPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("منصة CloudSoft Pro")).toBeInTheDocument();
    expect(screen.getByText(/شهادات معتمدة/i)).toBeInTheDocument();
  });

  it("renders LoginPage with Arabic branding and demo autofill button", () => {
    const qc = new QueryClient();
    render(
      <MemoryRouter>
        <QueryClientProvider client={qc}>
          <LoginPage />
        </QueryClientProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("منصة CloudSoft Pro")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^مدير$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^مدرس$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^طالب$/i })).toBeInTheDocument();
  });

  it("renders StatusBadge in Arabic cleanly", () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText("فعال")).toBeInTheDocument();
  });

  it("parses UTF-8 BOM CSV text with Arabic header mapping", () => {
    const csv = '\uFEFF"الاسم","البريد","الهاتف"\n"سارة خالد","sara@example.com","0501234567"';
    const rows = parseCsvText(csv, {
      "الاسم": "name",
      "البريد": "email",
      "الهاتف": "phone",
    });

    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({
      name: "سارة خالد",
      email: "sara@example.com",
      phone: "0501234567",
    });
  });
});
