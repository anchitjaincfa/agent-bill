"use client";

import type { AppRoute } from "@/lib/flow";
import { FlowProvider } from "@/components/providers/FlowProvider";
import { FlowApp } from "./FlowApp";

export function FlowPage({ route }: { route: AppRoute }) {
  return <FlowProvider><FlowApp route={route} /></FlowProvider>;
}
