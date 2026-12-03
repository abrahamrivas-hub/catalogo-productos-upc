"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Flex, Form, Input, Typography, theme } from "antd";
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
    <Flex component="main" justify="center" style={{ padding: token.paddingLG }}>
      <Card style={{ width: "100%", maxWidth: token.screenXS }}>
        <Typography.Title level={1}>Catálogo de Productos UPC</Typography.Title>
        <Typography.Title level={2}>Iniciar sesión</Typography.Title>
        {error && <Alert type="error" title={error} showIcon role="alert" />}
        <Form<LoginValues> name="login" layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="username" label="Usuario" rules={[{ required: true, message: "Ingresa tu usuario." }]}>
            <Input autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
          </Form.Item>
          <Form.Item name="password" label="Contraseña" rules={[{ required: true, message: "Ingresa tu contraseña." }]}>
            <Input.Password autoComplete="current-password" required />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={submitting} block>Iniciar sesión</Button>
        </Form>
      </Card>
    </Flex>
  );
}
