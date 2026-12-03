"use client";

import { Result, Typography } from "antd";

export function UnderConstruction() {
  return (
    <Result
      title={
        <Typography.Title level={1}>Catálogo de Productos UPC</Typography.Title>
      }
      subTitle="El catálogo está en construcción."
    />
  );
}
