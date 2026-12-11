import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "next-themes";
import { ErrorBoundary } from "react-error-boundary";
import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import ToastNotification from "@/components/ToastNotification";
import { captureFrontendException } from "@/lib/monitoring";
import { queryClient } from "@/lib/query-client";
import { Button } from "@/components/ui/button";

function ErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="text-xl font-bold text-destructive">حدث خطأ غير متوقع في الواجهة</h2>
      <p className="max-w-md text-sm text-muted-foreground">{error.message}</p>
      <Button onClick={resetErrorBoundary}>إعادة المحاولة</Button>
    </div>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(err, info) => captureFrontendException(err, info)}
    >
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <QueryClientProvider client={queryClient}>
          <NuqsAdapter>
            {children}
            <ToastNotification />
            <ReactQueryDevtools initialIsOpen={false} />
          </NuqsAdapter>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
