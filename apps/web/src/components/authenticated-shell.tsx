"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Avatar, Button, Flex, Layout, Tag, Typography, theme } from "antd";
import { BarcodeOutlined, LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { getSession, logout, TOKEN_KEY, type Session } from "@/lib/session";
import { PageLoader } from "./page-loader";

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("La sesión no está disponible.");
  return session;
}

export function AuthenticatedShell({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { token } = theme.useToken();

  useEffect(() => {
    async function restoreSession() {
      const storedSession = getSession();
      if (!storedSession) router.replace("/login");
      else setSession(storedSession);
    }
    void restoreSession();
    function handleStorage(event: StorageEvent) {
      if (event.key === TOKEN_KEY || event.key === null) {
        queryClient.clear();
        router.refresh();
        void restoreSession();
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [router, queryClient]);

  if (!session) return <PageLoader label="Cargando sesión…" fullScreen />;

  return (
    <SessionContext.Provider value={session}>
      <Layout style={{ minHeight: "100vh" }}>
        <Flex component="header" justify="space-between" align="center" wrap gap="middle" style={{ position: "sticky", top: 0, zIndex: token.zIndexBase + 10, padding: `${token.paddingSM}px ${token.paddingLG}px`, background: token.colorBgContainer, borderBottom: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`, boxShadow: token.boxShadowTertiary }}>
          <Flex align="center" gap="middle">
            <Avatar shape="square" size={token.controlHeightLG} icon={<BarcodeOutlined />} style={{ backgroundColor: token.colorPrimary, backgroundImage: `linear-gradient(135deg in oklab, ${token.colorPrimary}, ${token.colorPrimaryActive})`, boxShadow: token.boxShadowSecondary }} />
            <Flex vertical>
              <Typography.Title level={2} style={{ margin: 0, fontSize: token.fontSizeLG, lineHeight: token.lineHeightSM }}>Catálogo de Productos UPC</Typography.Title>
              <Typography.Text type="secondary" style={{ fontSize: token.fontSizeSM }}>Gestión del catálogo</Typography.Text>
            </Flex>
          </Flex>
          <Flex align="center" gap="middle" wrap>
            <Flex align="center" gap="small">
              <Avatar style={{ backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, fontWeight: token.fontWeightStrong }} icon={<UserOutlined />} />
              <Flex vertical>
                <Typography.Text strong style={{ lineHeight: token.lineHeightSM }}>{session.user.username}</Typography.Text>
                <Tag color={session.user.role === "admin" ? "geekblue" : "green"} style={{ width: "fit-content", marginInlineEnd: 0 }}>{session.user.role}</Tag>
              </Flex>
            </Flex>
            <Button type="text" icon={<LogoutOutlined />} onClick={() => { queryClient.clear(); logout(); }}>Cerrar sesión</Button>
          </Flex>
        </Flex>
        <Layout.Content style={{ padding: `${token.paddingLG}px ${token.paddingLG}px ${token.paddingXL}px`, width: "100%", maxWidth: token.screenXXL, margin: "0 auto" }}>
          <main>{children}</main>
        </Layout.Content>
      </Layout>
    </SessionContext.Provider>
  );
}
