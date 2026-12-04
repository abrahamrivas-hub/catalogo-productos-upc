import { Tag } from "antd";
import { categoryColors } from "@/theme/theme";

/** Etiqueta de categoría con su color; la subcategoría hereda el color de su categoría. */
export function CategoryTag({ code, subtle = false }: { code: string; subtle?: boolean }) {
  const category = code.split("-")[0];
  return <Tag color={subtle ? undefined : categoryColors[category] ?? "geekblue"} variant={subtle ? "outlined" : "filled"}>{code}</Tag>;
}
