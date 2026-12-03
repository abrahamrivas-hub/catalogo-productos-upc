"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Card, Col, Divider, Form, Input, Result, Row, Select, Space, Typography, theme } from "antd";
import { ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";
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

  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Link href={isEdit ? `/products/${product.id}` : "/products"}><ArrowLeftOutlined /> Volver</Link>
      <Card title={<Typography.Title level={1} style={{ margin: 0, fontSize: token.fontSizeHeading3 }}>{isEdit ? "Editar producto" : "Nuevo producto"}</Typography.Title>}>
        <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
          {formError && <Alert type="error" showIcon title="No se pudo guardar el producto" description={formError} closable={{ onClose: () => setFormError(undefined) }} />}
          {categories.isError && <Alert type="error" showIcon title="No se pudieron cargar las categorías" description={categories.error.message} />}

          <Form<FormValues>
            form={form}
            name="product"
            layout="vertical"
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
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  name="upcCode"
                  label="UpcCode"
                  validateFirst
                  validateDebounce={300}
                  normalize={(value?: string) => value?.trim()}
                  rules={[
                    { required: true, message: "El UpcCode es obligatorio." },
                    { pattern: UPC_PATTERN, message: "El UpcCode debe tener exactamente 12 dígitos." },
                    { validator: validateUniqueUpc },
                  ]}
                >
                  <Input inputMode="numeric" maxLength={12} placeholder="012345678905" autoComplete="off" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="upcDescription" label="UpcDescription">
                  <Input placeholder="Nombre del producto" autoComplete="off" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="categoryCode" label="Categoría" rules={[{ required: true, message: "La categoría es obligatoria." }]}>
                  <Select
                    showSearch
                    placeholder="Selecciona una categoría"
                    loading={categories.isPending}
                    options={categories.data?.map(({ code }) => ({ value: code, label: code }))}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="subCategoryCode" label="SubCategoría" rules={[{ required: true, message: "La subcategoría es obligatoria." }]}>
                  <Select
                    showSearch
                    placeholder={categoryCode ? "Selecciona una subcategoría" : "Selecciona primero una categoría"}
                    disabled={!categoryCode || mutation.isPending}
                    loading={subcategories.isFetching}
                    options={subcategories.data?.map(({ code }) => ({ value: code, label: code }))}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider titlePlacement="start">Auditoría</Divider>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Fecha de alta"><Input value={formatDate(audit.dateAdded)} disabled /></Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Agregado por"><Input value={audit.addedBy} disabled /></Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Fecha de modificación"><Input value={formatDate(audit.updatedDate)} disabled /></Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Modificado por"><Input value={audit.modifiedBy} disabled /></Form.Item>
              </Col>
            </Row>

            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={mutation.isPending}>
                {isEdit ? "Guardar cambios" : "Crear producto"}
              </Button>
              <Button onClick={() => router.push(isEdit ? `/products/${product.id}` : "/products")}>Cancelar</Button>
            </Space>
          </Form>
        </Space>
      </Card>
    </Space>
  );
}
