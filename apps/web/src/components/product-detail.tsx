"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Descriptions, Result, Space, Spin, Typography } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { ApiError, getProduct } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useSession } from "./authenticated-shell";
import { DeleteProductButton } from "./delete-product-button";

export function ProductDetail({ id }: { id: string }) {
  const router = useRouter();
  const isAdmin = useSession().user.role === "admin";
  const product = useQuery({ queryKey: ["products", id], queryFn: () => getProduct(id), retry: false });
  if (product.isPending) return <Spin description="Cargando producto…"><div aria-label="Cargando producto" /></Spin>;
  if (product.isError) {
    if (product.error instanceof ApiError && product.error.statusCode === 404) {
      return <Result status="404" title="Producto no encontrado" extra={<Link href="/products">Volver al listado</Link>} />;
    }
    return <Space orientation="vertical"><Link href="/products">Volver al listado</Link><Alert type="error" showIcon title="No se pudo cargar el producto" description={product.error.message} action={<Button onClick={() => void product.refetch()}>Reintentar</Button>} /></Space>;
  }
  const data = product.data;
  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Link href="/products">Volver al listado</Link>
      <Typography.Title level={1}>Detalle del producto</Typography.Title>
      <Space wrap>
        {isAdmin && <Button icon={<EditOutlined />} onClick={() => router.push(`/products/${data.id}/edit`)}>Editar</Button>}
        <DeleteProductButton id={data.id} onDeleted={() => router.replace("/products")} />
      </Space>
      <Descriptions bordered column={{ xs: 1, sm: 2 }} items={[
        { key: "id", label: "ID", children: data.id },
        { key: "upcCode", label: "UpcCode", children: data.upcCode },
        { key: "upcDescription", label: "UpcDescription", children: data.upcDescription || "—" },
        { key: "categoryCode", label: "Categoría", children: data.categoryCode },
        { key: "subCategoryCode", label: "SubCategoría", children: data.subCategoryCode },
        { key: "dateAdded", label: "Fecha de alta", children: formatDate(data.dateAdded) },
        { key: "updatedDate", label: "Fecha de modificación", children: formatDate(data.updatedDate) },
        { key: "addedBy", label: "Agregado por", children: data.addedBy || "—" },
        { key: "modifiedBy", label: "Modificado por", children: data.modifiedBy || "—" },
      ]} />
    </Space>
  );
}
