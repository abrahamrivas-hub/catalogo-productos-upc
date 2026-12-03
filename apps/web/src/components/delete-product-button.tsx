"use client";

import { App, Button, Popconfirm, Tooltip } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProduct } from "@/lib/api";
import { useSession } from "./authenticated-shell";

/** Botón de eliminar con confirmación; solo se muestra al rol admin. `compact` lo deja como icono para la tabla. */
export function DeleteProductButton({ id, onDeleted, compact = false }: { id: number; onDeleted?: () => void; compact?: boolean }) {
  const session = useSession();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const mutation = useMutation({
    mutationFn: () => deleteProduct(id),
    onSuccess: async () => {
      void message.success("Producto eliminado.");
      queryClient.removeQueries({ queryKey: ["products", String(id)], exact: true });
      onDeleted?.();
      await queryClient.invalidateQueries({ queryKey: ["products"], exact: true });
    },
    onError: (error) => { void message.error(error.message); },
  });

  if (session.user.role !== "admin") return null;

  const button = compact
    ? <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label="Eliminar" loading={mutation.isPending} />
    : <Button danger icon={<DeleteOutlined />} loading={mutation.isPending}>Eliminar</Button>;

  return (
    <Popconfirm title="¿Eliminar este producto?" description="Esta acción no se puede deshacer." okText="Eliminar" cancelText="Cancelar" okButtonProps={{ danger: true, loading: mutation.isPending }} onConfirm={() => mutation.mutateAsync().catch(() => undefined)}>
      {compact ? <Tooltip title="Eliminar">{button}</Tooltip> : button}
    </Popconfirm>
  );
}
