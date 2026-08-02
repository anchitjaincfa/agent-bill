"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Ribbon } from "@/components/disclosure";
import { Callout } from "@/components/ui/Callout";
import type { AppRoute } from "@/lib/flow";
import { useFlow } from "@/components/providers/FlowProvider";

const STEPS: ReadonlyArray<{ href: AppRoute; label: string }> = [
  { href: "/policy", label: "Source" },
  { href: "/extraction", label: "Review" },
  { href: "/clarify", label: "Clarify" },
  { href: "/priorities", label: "Priorities" },
  { href: "/compare", label: "Compare" },
];

export function FlowShell({ route, children }: { route: AppRoute; children: ReactNode }) {
  const { notice, storageStatus, state } = useFlow();
  const currentIndex = route === "/acknowledge"
    ? STEPS.findIndex((step) => step.href === "/compare")
    : STEPS.findIndex((step) => route === step.href || (route.startsWith("/offer/") && step.href === "/compare"));

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-950">
      <Ribbon compact />
      <header className="border-b border-white/10 bg-slate-950 text-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-lg font-black tracking-tight">Agent Bill</Link>
          <nav aria-label="Utility" className="flex items-center gap-2 text-sm font-semibold text-slate-300">
            <Link href="/switching" className="rounded-lg px-3 py-2 hover:bg-white/10 hover:text-white">Switching guide</Link>
            <Link href="/manage" className="rounded-lg px-3 py-2 hover:bg-white/10 hover:text-white">Manage data</Link>
          </nav>
        </div>
        {route !== "/" && route !== "/start" && route !== "/manage" ? (
          <div
            role="region"
            aria-label="Scrollable comparison progress"
            tabIndex={0}
            className="mx-auto w-full max-w-7xl overflow-x-auto px-4 pb-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:px-6 lg:px-8"
          >
            <ol className="flex min-w-max items-center gap-2 text-xs font-bold uppercase tracking-wide" aria-label="Comparison progress">
              {STEPS.map((step, index) => {
                const complete = currentIndex > index || (state?.comparisonAcknowledged && step.href === "/compare");
                const current = currentIndex === index;
                return (
                  <li key={step.href} aria-current={current ? "step" : undefined} className="flex items-center gap-2">
                    <span className={current ? "rounded-full bg-white px-3 py-1.5 text-slate-950" : complete ? "rounded-full bg-emerald-400/20 px-3 py-1.5 text-emerald-200" : "rounded-full bg-white/5 px-3 py-1.5 text-slate-400"}>
                      {complete ? "✓ " : ""}{step.label}
                    </span>
                    {index < STEPS.length - 1 ? <span aria-hidden="true" className="text-slate-700">→</span> : null}
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}
      </header>
      <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {notice ? <Callout role="status" tone={storageStatus === "unavailable" ? "caution" : "info"} className="mb-6" data-testid="flow-notice">{notice}</Callout> : null}
        {children}
      </main>
      <footer className="border-t border-white/10 px-4 py-8 text-center text-xs leading-5 text-slate-400">
        Built to make the ordering legible: your choices, the sample inputs, and every scored factor stay visible.
      </footer>
    </div>
  );
}
