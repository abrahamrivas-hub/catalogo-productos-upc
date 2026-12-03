import { Result } from "antd";
import Title from "antd/es/typography/Title";

export default function Home() {
  return (
    <main>
      <Result
        title={<Title level={1}>Catálogo de Productos UPC</Title>}
        subTitle="El catálogo está en construcción."
      />
    </main>
  );
}
