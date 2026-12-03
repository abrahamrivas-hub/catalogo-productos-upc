"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Avatar, Button, Card, Flex, Form, Input, Typography, theme } from "antd";
import { BarcodeOutlined, LockOutlined, UserOutlined } from "@ant-design/icons";
import { login } from "@/lib/api";
import { getSession, saveSession } from "@/lib/session";

type LoginValues = { username: string; password: string };

export function LoginForm() {
  const router = useRouter();
  const { token } = theme.useToken();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (getSession()) router.replace("/products");
  }, [router]);

  async function handleSubmit(values: LoginValues) {
    setSubmitting(true);
    setError(undefined);
    try {
      const session = await login(values.username, values.password);
      saveSession(session.token);
      router.replace("/products");
    } catch (error) {
      setError(error instanceof Error ? error.message : "No se pudo iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Flex component="main" justify="center" align="center" style={{ minHeight: "100vh", padding: token.paddingLG, background: token.colorBgLayout }}>
      <Card style={{ width: "100%", maxWidth: token.screenXS, boxShadow: token.boxShadow }}>
        <Flex vertical align="center" gap="small" style={{ marginBottom: token.marginLG }}>
          <Avatar shape="square" size={token.controlHeightLG * 1.5} icon={<BarcodeOutlined />} style={{ background: token.colorPrimary }} />
          <Typography.Title level={1} style={{ margin: 0, fontSize: token.fontSizeHeading3, textAlign: "center" }}>Catálogo de Productos UPC</Typography.Title>
          <Typography.Text type="secondary">Inicia sesión para continuar</Typography.Text>
        </Flex>
        {error && <Alert type="error" title={error} showIcon role="alert" style={{ marginBottom: token.marginMD }} />}
        <Form<LoginValues> name="login" layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="username" label="Usuario" rules={[{ required: true, message: "Ingresa tu usuario." }]}>
            <Input prefix={<UserOutlined />} placeholder="admin@prueba.local" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
          </Form.Item>
          <Form.Item name="password" label="Contraseña" rules={[{ required: true, message: "Ingresa tu contraseña." }]}>
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" required />
          </Form.Item>
          <Button type="primary" htmlType="submit" size="large" loading={submitting} block>Iniciar sesión</Button>
        </Form>
      </Card>
    </Flex>
  );
}
