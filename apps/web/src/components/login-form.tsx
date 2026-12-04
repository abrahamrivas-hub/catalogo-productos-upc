"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Avatar, Button, Card, Col, Flex, Form, Input, Row, Typography, theme } from "antd";
import { BarcodeOutlined, CheckCircleFilled, LockOutlined, UserOutlined } from "@ant-design/icons";
import { login } from "@/lib/api";
import { getSession, saveSession } from "@/lib/session";

type LoginValues = { username: string; password: string };

const HIGHLIGHTS = [
  "Catálogo cargado y validado desde el CSV oficial",
  "Acceso por roles: admin administra, manager consulta",
  "UPC único de 12 dígitos en todo el catálogo",
];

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
    <main>
      <Row style={{ minHeight: "100vh", background: token.colorBgLayout }}>
        <Col xs={0} lg={11} style={{ backgroundColor: token.colorPrimary, backgroundImage: `linear-gradient(150deg in oklab, ${token.colorPrimary}, ${token.colorPrimaryActive})`, color: token.colorTextLightSolid }}>
          <Flex vertical justify="space-between" gap="large" style={{ minHeight: "100vh", padding: token.paddingXL * 2, paddingBottom: token.paddingXL * 6 }}>
            <Flex align="center" gap="middle">
              <Avatar shape="square" size={token.controlHeightLG} icon={<BarcodeOutlined />} style={{ backgroundColor: token.colorBgContainer, color: token.colorPrimary }} />
              <Typography.Text strong style={{ color: token.colorTextLightSolid, fontSize: token.fontSizeLG }}>Catálogo UPC</Typography.Text>
            </Flex>
            <Flex vertical gap="large">
              <Typography.Title level={2} style={{ margin: 0, color: token.colorTextLightSolid, fontSize: token.fontSizeHeading1 }}>Tu catálogo de productos, ordenado y confiable.</Typography.Title>
              <Flex vertical gap="middle">
                {HIGHLIGHTS.map((text) => (
                  <Flex key={text} align="center" gap="small">
                    <CheckCircleFilled aria-hidden />
                    <Typography.Text style={{ color: token.colorTextLightSolid, fontSize: token.fontSizeLG }}>{text}</Typography.Text>
                  </Flex>
                ))}
              </Flex>
            </Flex>
          </Flex>
        </Col>
        <Col xs={24} lg={13}>
          <Flex justify="center" align="center" style={{ height: "100%", padding: token.paddingLG }}>
            <Card variant="borderless" style={{ width: "100%", maxWidth: token.screenXS, boxShadow: token.boxShadowSecondary }}>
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
        </Col>
      </Row>
    </main>
  );
}
