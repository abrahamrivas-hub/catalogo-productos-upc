"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spin } from "antd";
import { getSession } from "@/lib/session";

export function SessionRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace(getSession() ? "/products" : "/login");
  }, [router]);
  return <Spin description="Cargando sesión…"><div aria-label="Cargando sesión" /></Spin>;
}
