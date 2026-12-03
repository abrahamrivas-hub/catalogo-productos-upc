import { Result, Typography } from "antd";

export default function Home() {
  return (
    <main>
      <Result
        title={<Typography.Title level={1}>Catálogo de Productos UPC</Typography.Title>}
        subTitle="El catálogo está en construcción."
      />
    </main>
  );
}
