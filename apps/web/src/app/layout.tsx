import type { Metadata } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Providers } from "@/theme/providers";

export const metadata: Metadata = {
  title: "Catálogo de Productos UPC",
  description: "Consulta y administración del catálogo de productos UPC.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" style={{ scrollPaddingTop: "5rem" }}>
      <body>
        <AntdRegistry>
          <Providers>{children}</Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
