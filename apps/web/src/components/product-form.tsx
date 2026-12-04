"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Avatar, Button, Card, Col, Descriptions, Flex, Form, Input, Result, Row, Select, Space, Typography, theme } from "antd";
import { AppstoreOutlined, ArrowLeftOutlined, BarcodeOutlined, CalendarOutlined, HistoryOutlined, PartitionOutlined, SaveOutlined, UserOutlined } from "@ant-design/icons";
import {
  ApiError,
  createProduct,
  getCategories,
  getProducts,
  getSubcategories,
  updateProduct,
  type Product,
  type ProductInput,
} from "@/lib/api";
import { formatDate, nowIsoUtc } from "@/lib/format";
import { useSession } from "./authenticated-shell";

type FormValues = Pick<ProductInput, "upcCode" | "upcDescription" | "categoryCode" | "subCategoryCode">;
type Audit = Pick<ProductInput, "dateAdded" | "addedBy" | "updatedDate" | "modifiedBy">;

const EDITABLE_FIELDS: (keyof FormValues)[] = ["upcCode", "upcDescription", "categoryCode", "subCategoryCode"];
const UPC_PATTERN = /^\d{12}$/;
const DUPLICATE_UPC = "Este UpcCode ya existe en el catálogo.";

/** Formulario de alta y edición de productos; solo lo usa el rol admin. */
export function ProductForm({ product }: { product?: Product }) {
  const { token } = theme.useToken();
  const session = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string>();
  const isEdit = product !== undefined;

  const [audit] = useState<Audit>(() => {
    const now = nowIsoUtc();
    return {
      dateAdded: product?.dateAdded ?? now,
      addedBy: product?.addedBy ?? session.user.username,
      updatedDate: now,
      modifiedBy: session.user.username,
    };
  });

  const categoryCode = Form.useWatch("categoryCode", form);
  const categories = useQuery({ queryKey: ["categories"], queryFn: getCategories, retry: false });
  const subcategories = useQuery({
    queryKey: ["subcategories", categoryCode],
    queryFn: () => getSubcategories(categoryCode as string),
    enabled: Boolean(categoryCode),
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const input: ProductInput = { ...values, upcDescription: values.upcDescription ?? "", ...audit };
      return isEdit ? updateProduct(product.id, input) : createProduct(input);
    },
    onSuccess: async () => {
      void message.success(isEdit ? "Producto actualizado." : "Producto creado.");
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      router.push("/products");
    },
    onError: (error) => showServerErrors(error),
  });

  /** Lleva cada mensaje de la API al campo que nombra; lo que no es de un campo va a la alerta general. */
  function showServerErrors(error: Error) {
    if (!(error instanceof ApiError)) {
      setFormError(error.message);
      return;
    }
    if (error.statusCode === 409) {
      form.setFields([{ name: "upcCode", errors: [DUPLICATE_UPC] }]);
      return;
    }
    const general: string[] = [];
    const byField = new Map<keyof FormValues, string[]>();
    for (const text of error.messages) {
      const field = EDITABLE_FIELDS.find((name) => text.startsWith(`${name} `));
      if (field) byField.set(field, [...(byField.get(field) ?? []), text]);
      else general.push(text);
    }
    form.setFields([...byField].map(([name, errors]) => ({ name, errors })));
    if (general.length) setFormError(general.join(" "));
  }

  async function validateUniqueUpc(_: unknown, value: string | undefined) {
    if (!value || !UPC_PATTERN.test(value)) return;
    let products: Product[];
    try {
      products = await queryClient.fetchQuery({ queryKey: ["products"], queryFn: getProducts, staleTime: 30_000 });
    } catch {
      return;
    }
    if (products.some((item) => item.upcCode === value && item.id !== product?.id)) {
      throw new Error(DUPLICATE_UPC);
    }
  }

  if (session.user.role !== "admin") {
    return (
      <Result
        status="403"
        title="Sin permiso"
        subTitle="Solo el rol admin puede crear o editar productos."
        extra={<Link href="/products">Volver al listado</Link>}
      />
    );
  }

  const sectionTitle = (icon: ReactNode, title: string, subtitle: string) => (
    <Flex align="center" gap="middle" style={{ paddingBlock: token.paddingSM }}>
      <Avatar shape="square" icon={icon} style={{ backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, flexShrink: 0 }} />
      <Flex vertical>
        <Typography.Text strong style={{ fontSize: token.fontSizeLG }}>{title}</Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: token.fontSizeSM, fontWeight: "normal" }}>{subtitle}</Typography.Text>
      </Flex>
    </Flex>
  );

  return (
    <Space orientation="vertical" size="large" style={{ width: "100%" }}>
      <div>
        <Link href={isEdit ? `/products/${product.id}` : "/products"}><ArrowLeftOutlined /> Volver</Link>
        <Typography.Title level={1} style={{ margin: `${token.marginXS}px 0 0`, fontSize: token.fontSizeHeading2 }}>{isEdit ? "Editar producto" : "Nuevo producto"}</Typography.Title>
        <Typography.Text type="secondary">
          {isEdit ? `Modifica los datos del producto ${product.upcCode}.` : "Registra un producto nuevo en el catálogo."} Los campos con * son obligatorios.
        </Typography.Text>
      </div>

      {formError && <Alert type="error" showIcon title="No se pudo guardar el producto" description={formError} closable={{ onClose: () => setFormError(undefined) }} />}
      {categories.isError && <Alert type="error" showIcon title="No se pudieron cargar las categorías" description={categories.error.message} />}

      <Form<FormValues>
        form={form}
        name="product"
        layout="vertical"
        size="large"
        requiredMark
        initialValues={product && {
          upcCode: product.upcCode,
          upcDescription: product.upcDescription,
          categoryCode: product.categoryCode,
          subCategoryCode: product.subCategoryCode,
        }}
        onValuesChange={(changed: Partial<FormValues>) => {
          if ("categoryCode" in changed) form.setFieldValue("subCategoryCode", undefined);
          setFormError(undefined);
        }}
        onFinish={(values) => mutation.mutate(values)}
        disabled={mutation.isPending}
      >
        <Row gutter={[token.marginLG, token.marginLG]}>
          <Col xs={24} lg={16}>
            <Card variant="borderless" style={{ boxShadow: token.boxShadowTertiary }} title={sectionTitle(<BarcodeOutlined />, "Datos del producto", "Código, descripción y clasificación")}>
              <Form.Item
                name="upcCode"
                label="UpcCode"
                extra="Exactamente 12 dígitos numéricos. Debe ser único en el catálogo."
                validateFirst
                validateDebounce={300}
                normalize={(value?: string) => value?.trim()}
                rules={[
                  { required: true, message: "El UpcCode es obligatorio." },
                  { pattern: UPC_PATTERN, message: "El UpcCode debe tener exactamente 12 dígitos." },
                  { validator: validateUniqueUpc },
                ]}
              >
                <Input inputMode="numeric" maxLength={12} showCount placeholder="012345678905" autoComplete="off" prefix={<BarcodeOutlined style={{ color: token.colorTextTertiary }} />} />
              </Form.Item>
              <Form.Item name="upcDescription" label="UpcDescription" extra="Opcional. Nombre con el que se reconoce el producto.">
                <Input placeholder="Ej. Leche Entera 1L" autoComplete="off" />
              </Form.Item>
              <Row gutter={token.margin}>
                <Col xs={24} md={12}>
                  <Form.Item name="categoryCode" label="Categoría" rules={[{ required: true, message: "La categoría es obligatoria." }]}>
                    <Select
                      showSearch
                      placeholder="Selecciona una categoría"
                      loading={categories.isPending}
                      suffix={<AppstoreOutlined />}
                      options={categories.data?.map(({ code }) => ({ value: code, label: code }))}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="subCategoryCode" label="SubCategoría" extra={categoryCode ? undefined : "Se habilita al elegir la categoría."} rules={[{ required: true, message: "La subcategoría es obligatoria." }]}>
                    <Select
                      showSearch
                      placeholder={categoryCode ? "Selecciona una subcategoría" : "Selecciona primero una categoría"}
                      disabled={!categoryCode || mutation.isPending}
                      loading={subcategories.isFetching}
                      suffix={<PartitionOutlined />}
                      options={subcategories.data?.map(({ code }) => ({ value: code, label: code }))}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card variant="borderless" style={{ boxShadow: token.boxShadowTertiary, height: "100%" }} title={sectionTitle(<HistoryOutlined />, "Auditoría", "La asigna el servidor al guardar")}>
              <Descriptions
                column={1}
                size="small"
                items={[
                  { key: "dateAdded", label: <Space size={4}><CalendarOutlined />Fecha de alta</Space>, children: formatDate(audit.dateAdded) },
                  { key: "addedBy", label: <Space size={4}><UserOutlined />Agregado por</Space>, children: audit.addedBy },
                  { key: "updatedDate", label: <Space size={4}><CalendarOutlined />Fecha de modificación</Space>, children: formatDate(audit.updatedDate) },
                  { key: "modifiedBy", label: <Space size={4}><UserOutlined />Modificado por</Space>, children: audit.modifiedBy },
                ]}
              />
              <Alert type="info" showIcon style={{ marginTop: token.margin }} title="Solo lectura" description="Estos datos no se editan: el servidor registra quién y cuándo." />
            </Card>
          </Col>
        </Row>

        <Card variant="borderless" style={{ marginTop: token.marginLG, boxShadow: token.boxShadowTertiary }} styles={{ body: { padding: `${token.paddingSM}px ${token.paddingLG}px` } }}>
          <Flex justify="space-between" align="center" wrap gap="middle">
            <Typography.Text type="secondary">{isEdit ? "Los cambios se aplican al guardar." : "El producto aparecerá en el listado al crearlo."}</Typography.Text>
            <Space>
              <Button onClick={() => router.push(isEdit ? `/products/${product.id}` : "/products")}>Cancelar</Button>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={mutation.isPending}>
                {isEdit ? "Guardar cambios" : "Crear producto"}
              </Button>
            </Space>
          </Flex>
        </Card>
      </Form>
    </Space>
  );
}
