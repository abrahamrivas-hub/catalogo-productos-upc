"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Flex, Space, Table, Typography, type TableColumnsType } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { getProducts, type Product } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useSession } from "./authenticated-shell";
import { DeleteProductButton } from "./delete-product-button";

export function ProductsList() {
  const router = useRouter();
  const isAdmin = useSession().user.role === "admin";
  const products = useQuery({ queryKey: ["products"], queryFn: getProducts, retry: false });
  const columns: TableColumnsType<Product> = [
    { title: "UpcDescription", dataIndex: "upcDescription", render: (value: string) => value || "—" },
    { title: "UpcCode", dataIndex: "upcCode" },
    { title: "Categoría", dataIndex: "categoryCode" },
    { title: "SubCategoría", dataIndex: "subCategoryCode" },
    { title: "Fecha de alta", dataIndex: "dateAdded", render: formatDate },
    { title: "Fecha de modificación", dataIndex: "updatedDate", render: formatDate },
    {
      title: "Acciones", key: "actions",
      render: (_, product) => <Space wrap><Link href={`/products/${product.id}`}>Ver detalle</Link>{isAdmin && <Link href={`/products/${product.id}/edit`}><EditOutlined /> Editar</Link>}<DeleteProductButton id={product.id} /></Space>,
    },
  ];

  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Flex justify="space-between" align="center" wrap gap="middle">
        <Typography.Title level={1} style={{ margin: 0 }}>Productos</Typography.Title>
        {isAdmin && <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push("/products/new")}>Nuevo producto</Button>}
      </Flex>
      {products.isError && <Alert type="error" showIcon title="No se pudieron cargar los productos" description={products.error.message} action={<Button onClick={() => void products.refetch()}>Reintentar</Button>} />}
      <Table<Product> rowKey="id" columns={columns} dataSource={products.data} loading={products.isPending || products.isFetching} scroll={{ x: "max-content" }} pagination={{ pageSize: 10, showSizeChanger: true, showTotal: total => `${total} productos` }} locale={{ emptyText: products.isError ? "No se pudo obtener el catálogo." : "No hay productos." }} />
    </Space>
  );
}
