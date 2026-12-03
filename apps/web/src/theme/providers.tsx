"use client";

import { useState, type ReactNode } from "react";
import { App, ConfigProvider } from "antd";
import esES from "antd/locale/es_ES";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { appTheme } from "./theme";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <ConfigProvider theme={appTheme} locale={esES}>
      <App>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </App>
    </ConfigProvider>
  );
}
