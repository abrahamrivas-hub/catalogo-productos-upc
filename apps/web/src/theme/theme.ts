import { theme, type ThemeConfig } from "antd";

export const appTheme: ThemeConfig = {
  token: { ...theme.defaultSeed, borderRadius: 8 },
  components: {
    Card: { headerFontSize: 20 },
    Table: { headerBorderRadius: 8 },
  },
};
