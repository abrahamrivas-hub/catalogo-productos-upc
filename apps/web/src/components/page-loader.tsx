"use client";

import { Flex, Spin, Typography, theme } from "antd";

/** Indicador de carga centrado: a pantalla completa (sesión) o en el área de contenido (datos). */
export function PageLoader({ label, fullScreen = false }: { label: string; fullScreen?: boolean }) {
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      align="center"
      justify="center"
      gap="middle"
      role="status"
      aria-live="polite"
      style={{ minHeight: fullScreen ? "100vh" : "60vh", background: fullScreen ? token.colorBgLayout : undefined }}
    >
      <Spin size="large" />
      <Typography.Text type="secondary">{label}</Typography.Text>
    </Flex>
  );
}
