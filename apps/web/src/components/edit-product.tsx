"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Result, Spin } from "antd";
import { ApiError, getProduct } from "@/lib/api";
import { ProductForm } from "./product-form";

/** Carga el producto y abre el formulario de edición; 404 si no existe. */
export function EditProduct({ id }: { id: string }) {
  const product = useQuery({ queryKey: ["products", id], queryFn: () => getProduct(id), retry: false });
  if (product.isPending) return <Spin description="Cargando producto…"><div aria-label="Cargando producto" /></Spin>;
  if (product.isError) {
    if (product.error instanceof ApiError && product.error.statusCode === 404) {
      return <Result status="404" title="Producto no encontrado" extra={<Link href="/products">Volver al listado</Link>} />;
    }
    return <Alert type="error" showIcon title="No se pudo cargar el producto" description={product.error.message} action={<Button onClick={() => void product.refetch()}>Reintentar</Button>} />;
  }
  return <ProductForm key={product.data.id} product={product.data} />;
}
