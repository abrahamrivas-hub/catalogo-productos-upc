"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Avatar, Button, Flex, Layout, Spin, Tag, Typography, theme } from "antd";
import { BarcodeOutlined, LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { getSession, logout, TOKEN_KEY, type Session } from "@/lib/session";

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

  if (!session) return <Spin description="Cargando sesión…"><div aria-label="Cargando sesión" /></Spin>;

  return (
    <SessionContext.Provider value={session}>
      <Layout style={{ minHeight: "100vh" }}>
        <Flex component="header" justify="space-between" align="center" wrap gap="middle" style={{ padding: `${token.paddingSM}px ${token.paddingLG}px`, background: token.colorBgContainer, borderBottom: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`, boxShadow: token.boxShadowTertiary }}>
          <Flex align="center" gap="small">
            <Avatar shape="square" icon={<BarcodeOutlined />} style={{ background: token.colorPrimary }} />
            <Typography.Title level={2} style={{ margin: 0, fontSize: token.fontSizeHeading4 }}>Catálogo de Productos UPC</Typography.Title>
          </Flex>
          <Flex align="center" gap="small" wrap>
            <Avatar icon={<UserOutlined />} />
            <Typography.Text>{session.user.username}</Typography.Text>
            <Tag color={session.user.role === "admin" ? "geekblue" : "green"}>{session.user.role}</Tag>
            <Button icon={<LogoutOutlined />} onClick={() => { queryClient.clear(); logout(); }}>Cerrar sesión</Button>
          </Flex>
        </Flex>
        <Layout.Content style={{ padding: token.paddingLG, width: "100%", maxWidth: token.screenXXL, margin: "0 auto" }}>
          <main>{children}</main>
        </Layout.Content>
      </Layout>
    </SessionContext.Provider>
  );
}
