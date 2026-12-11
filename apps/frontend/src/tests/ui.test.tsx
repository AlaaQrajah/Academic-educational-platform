import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginPage from "@/pages/auth/LoginPage";
import { StatusBadge } from "@/components/shared/StatusBadge";

describe("Frontend UI Tests", () => {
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
});
