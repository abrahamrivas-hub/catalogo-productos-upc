"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Alert, Avatar, Button, Card, Descriptions, Divider, Flex, Result, Space, Typography, theme } from "antd";
import { ArrowLeftOutlined, BarcodeOutlined, EditOutlined } from "@ant-design/icons";
import { ApiError, getProduct } from "@/lib/api";
import { PageLoader } from "./page-loader";
import { formatDate } from "@/lib/format";
import { useSession } from "./authenticated-shell";
import { CategoryTag } from "./category-tag";
import { DeleteProductButton } from "./delete-product-button";

export function ProductDetail({ id }: { id: string }) {
  const { token } = theme.useToken();
  const router = useRouter();
  const isAdmin = useSession().user.role === "admin";
  const product = useQuery({ queryKey: ["products", id], queryFn: () => getProduct(id), retry: false });
  if (product.isPending) return <PageLoader label="Cargando producto…" />;
  if (product.isError) {
    if (product.error instanceof ApiError && product.error.statusCode === 404) {
      return <Result status="404" title="Producto no encontrado" extra={<Link href="/products">Volver al listado</Link>} />;
    }
    return <Space orientation="vertical"><Link href="/products">Volver al listado</Link><Alert type="error" showIcon title="No se pudo cargar el producto" description={product.error.message} action={<Button onClick={() => void product.refetch()}>Reintentar</Button>} /></Space>;
  }
  const data = product.data;
  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Link href="/products"><ArrowLeftOutlined /> Volver al listado</Link>
      <Card
        variant="borderless"
        style={{ boxShadow: token.boxShadowTertiary }}
        title={<Typography.Title level={1} style={{ margin: 0, fontSize: token.fontSizeHeading3 }}>Detalle del producto</Typography.Title>}
        extra={<Space wrap>
          {isAdmin && <Button icon={<EditOutlined />} onClick={() => router.push(`/products/${data.id}/edit`)}>Editar</Button>}
          <DeleteProductButton id={data.id} onDeleted={() => router.replace("/products")} />
        </Space>}
      >
        <Flex align="center" gap="middle" wrap>
          <Avatar shape="square" size={token.controlHeightLG * 1.5} icon={<BarcodeOutlined />} style={{ backgroundColor: token.colorPrimaryBg, color: token.colorPrimary }} />
          <Flex vertical gap={token.marginXXS}>
            <Typography.Text strong style={{ fontSize: token.fontSizeHeading4 }}>{data.upcDescription || "Sin descripción"}</Typography.Text>
            <Space size="small" wrap>
              <Typography.Text code copyable>{data.upcCode}</Typography.Text>
              <CategoryTag code={data.categoryCode} />
              <CategoryTag code={data.subCategoryCode} subtle />
            </Space>
          </Flex>
        </Flex>
        <Divider />
        <Descriptions bordered column={{ xs: 1, sm: 2 }} items={[
          { key: "id", label: "ID", children: data.id },
          { key: "upcCode", label: "UpcCode", children: <Typography.Text code copyable>{data.upcCode}</Typography.Text> },
          { key: "upcDescription", label: "UpcDescription", children: data.upcDescription || "—" },
          { key: "categoryCode", label: "Categoría", children: <CategoryTag code={data.categoryCode} /> },
          { key: "subCategoryCode", label: "SubCategoría", children: <CategoryTag code={data.subCategoryCode} subtle /> },
          { key: "dateAdded", label: "Fecha de alta", children: formatDate(data.dateAdded) },
          { key: "updatedDate", label: "Fecha de modificación", children: formatDate(data.updatedDate) },
          { key: "addedBy", label: "Agregado por", children: data.addedBy || "—" },
          { key: "modifiedBy", label: "Modificado por", children: data.modifiedBy || "—" },
        ]} />
      </Card>
    </Space>
  );
}
