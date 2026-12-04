"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/session";
import { PageLoader } from "./page-loader";

export function SessionRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace(getSession() ? "/products" : "/login");
  }, [router]);
  return <PageLoader label="Cargando sesión…" fullScreen />;
}
