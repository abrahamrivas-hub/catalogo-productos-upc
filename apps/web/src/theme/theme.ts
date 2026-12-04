import { theme, type ThemeConfig } from "antd";

/** Tema de la aplicación: todos los colores, radios y sombras de la UI salen de aquí. */
export const appTheme: ThemeConfig = {
  token: {
    ...theme.defaultSeed,
    colorPrimary: "#4f46e5",
    colorInfo: "#4f46e5",
    colorLink: "#4f46e5",
    colorBgLayout: "#f5f6fa",
    borderRadius: 10,
    fontSize: 14,
  },
  components: {
    Card: { headerFontSize: 18 },
    Table: { headerBorderRadius: 10, headerColor: "#475467", rowHoverBg: "#f5f5ff" },
    Button: { primaryShadow: "0 4px 12px rgb(79 70 229 / 0.25)", fontWeight: 500 },
    Statistic: { contentFontSize: 26 },
  },
};

/** Color de etiqueta por categoría, para reconocerlas de un vistazo. */
export const categoryColors: Record<string, string> = {
  BEB: "blue",
  LAC: "cyan",
  LIM: "purple",
  PAN: "gold",
  SNK: "magenta",
};
