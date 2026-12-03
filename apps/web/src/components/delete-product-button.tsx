"use client";

import { App, Button, Popconfirm } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProduct } from "@/lib/api";
import { useSession } from "./authenticated-shell";

export function DeleteProductButton({ id, onDeleted }: { id: number; onDeleted?: () => void }) {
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

  return (
    <Popconfirm title="¿Eliminar este producto?" description="Esta acción no se puede deshacer." okText="Eliminar" cancelText="Cancelar" okButtonProps={{ danger: true, loading: mutation.isPending }} onConfirm={() => mutation.mutateAsync().catch(() => undefined)}>
      <Button danger icon={<DeleteOutlined />} loading={mutation.isPending}>Eliminar</Button>
    </Popconfirm>
  );
}
