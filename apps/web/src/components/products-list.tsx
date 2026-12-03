"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Card, Flex, Input, Select, Space, Table, Tag, Tooltip, Typography, type TableColumnsType, theme } from "antd";
import { EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { getProducts, type Product } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useSession } from "./authenticated-shell";
import { DeleteProductButton } from "./delete-product-button";

const PAGE_SIZES = [10, 20, 50, 100];

/** Texto en minúsculas y sin tildes, para que la búsqueda ignore mayúsculas y acentos. */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function matches(product: Product, term: string): boolean {
  if (!term) return true;
  return [product.upcCode, product.upcDescription, product.categoryCode, product.subCategoryCode]
    .some((value) => normalize(value).includes(term));
}

export function ProductsList() {
  const { token } = theme.useToken();
  const router = useRouter();
  const isAdmin = useSession().user.role === "admin";
  const products = useQuery({ queryKey: ["products"], queryFn: getProducts, retry: false });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>();
  const [pagination, setPagination] = useState({ current: 1, pageSize: PAGE_SIZES[0] });
  const term = normalize(useDeferredValue(search).trim());

  const categories = useMemo(
    () => [...new Set(products.data?.map((product) => product.categoryCode))].sort(),
    [products.data],
  );
  const visible = useMemo(
    () => (products.data ?? []).filter((product) => (!category || product.categoryCode === category) && matches(product, term)),
    [products.data, category, term],
  );

  function resetPage() {
    setPagination((current) => ({ ...current, current: 1 }));
  }

  const columns: TableColumnsType<Product> = [
    {
      title: "UpcCode", dataIndex: "upcCode", width: 170,
      render: (value: string) => <Typography.Text code copyable={{ tooltips: ["Copiar", "Copiado"] }}>{value}</Typography.Text>,
    },
    {
      title: "UpcDescription", dataIndex: "upcDescription", ellipsis: true,
      sorter: (a, b) => a.upcDescription.localeCompare(b.upcDescription, "es"),
      render: (value: string) => value || <Typography.Text type="secondary">Sin descripción</Typography.Text>,
    },
    { title: "Categoría", dataIndex: "categoryCode", width: 110, render: (value: string) => <Tag color="blue">{value}</Tag> },
    { title: "SubCategoría", dataIndex: "subCategoryCode", width: 130, render: (value: string) => <Tag>{value}</Tag> },
    {
      title: "Fecha de alta", dataIndex: "dateAdded", width: 170, render: (value: string) => <span style={{ whiteSpace: "nowrap" }}>{formatDate(value)}</span>,
      sorter: (a, b) => a.dateAdded.localeCompare(b.dateAdded),
    },
    {
      title: "Fecha de modificación", dataIndex: "updatedDate", width: 190, render: (value: string) => <span style={{ whiteSpace: "nowrap" }}>{formatDate(value)}</span>,
      sorter: (a, b) => a.updatedDate.localeCompare(b.updatedDate), defaultSortOrder: "descend",
    },
    {
      title: "Acciones", key: "actions", fixed: "right", width: isAdmin ? 170 : 90,
      render: (_, product) => (
        <Space size="small">
          <Tooltip title="Ver detalle">
            <Link href={`/products/${product.id}`} aria-label={`Ver detalle de ${product.upcCode}`}><EyeOutlined /> Ver</Link>
          </Tooltip>
          {isAdmin && (
            <Tooltip title="Editar">
              <Link href={`/products/${product.id}/edit`} aria-label={`Editar ${product.upcCode}`}><EditOutlined /> Editar</Link>
            </Tooltip>
          )}
          <DeleteProductButton id={product.id} compact />
        </Space>
      ),
    },
  ];

  return (
    <Card
      title={<Typography.Title level={1} style={{ margin: 0, fontSize: token.fontSizeHeading3 }}>Productos</Typography.Title>}
      extra={isAdmin && <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push("/products/new")}>Nuevo producto</Button>}
    >
      <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
        <Flex gap="middle" wrap align="center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Buscar por UPC, descripción, categoría o subcategoría"
            aria-label="Buscar productos"
            value={search}
            onChange={(event) => { setSearch(event.target.value); resetPage(); }}
            style={{ flex: 1, minWidth: 260 }}
          />
          <Select
            allowClear
            placeholder="Todas las categorías"
            aria-label="Filtrar por categoría"
            value={category}
            onChange={(value?: string) => { setCategory(value); resetPage(); }}
            options={categories.map((code) => ({ value: code, label: code }))}
            style={{ minWidth: 200 }}
          />
          <Tooltip title="Recargar">
            <Button icon={<ReloadOutlined />} aria-label="Recargar" loading={products.isFetching} onClick={() => void products.refetch()} />
          </Tooltip>
        </Flex>

        {products.isError && <Alert type="error" showIcon title="No se pudieron cargar los productos" description={products.error.message} action={<Button onClick={() => void products.refetch()}>Reintentar</Button>} />}

        <Table<Product>
          rowKey="id"
          size="middle"
          columns={columns}
          dataSource={visible}
          loading={products.isPending}
          scroll={{ x: "max-content" }}
          pagination={{
            ...pagination,
            total: visible.length,
            showSizeChanger: true,
            showQuickJumper: true,
            pageSizeOptions: PAGE_SIZES,
            showTotal: (total, [from, to]) => `${from}-${to} de ${total} productos${term || category ? " (filtrados)" : ""}`,
            onChange: (current, pageSize) => setPagination({ current, pageSize }),
          }}
          locale={{ emptyText: products.isError ? "No se pudo obtener el catálogo." : term || category ? "Ningún producto coincide con la búsqueda." : "No hay productos." }}
        />
      </Space>
    </Card>
  );
}
