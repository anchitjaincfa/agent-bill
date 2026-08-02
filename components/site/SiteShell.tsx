import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/components/ui";

const primaryLinks = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/glossary", label: "Glossary" },
  { href: "/about-this-demo", label: "About this demo" },
] as const;

export interface SiteShellProps {
  children: ReactNode;
  current?: string;
}

const navigationLinkClasses =
  "inline-flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300";

const footerLinkClasses =
  "inline-flex min-h-11 items-center rounded-lg hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300";

export function SiteShell({ children, current }: SiteShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            aria-current={current === "/" ? "page" : undefined}
            className="inline-flex min-h-11 items-center gap-3 rounded-xl font-black tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            href="/"
          >
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-xl bg-emerald-300 text-sm text-slate-950"
            >
              AB
            </span>
            <span>Agent Bill</span>
          </Link>
          <nav aria-label="Primary navigation">
            <ul className="flex flex-wrap items-center justify-end gap-1 text-sm font-semibold text-slate-300">
              {primaryLinks.map((link) => {
                const isCurrent = link.href === current;
                return (
                  <li key={link.href}>
                    <Link
                      aria-current={isCurrent ? "page" : undefined}
                      className={cn(
                        navigationLinkClasses,
                        isCurrent && "bg-white/10 text-white",
                      )}
                      href={link.href}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <main className="flex-1 scroll-mt-24" id="main-content">
        {children}
      </main>

      <footer className="border-t border-white/10 bg-slate-950">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="text-lg font-black">Agent Bill</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
              A fictional, educational insurance-comparison demo. It is not a
              quote, recommendation, or offer to buy or sell insurance.
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <h2 className="text-sm font-bold text-white">Learn</h2>
            <ul className="mt-2 space-y-1 text-sm text-slate-400">
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <Link className={footerLinkClasses} href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-bold text-white">Project</h2>
            <Link
              aria-current={current === "/blueprint" ? "page" : undefined}
              className={cn(footerLinkClasses, "mt-2 text-sm text-slate-400")}
              href="/blueprint"
            >
              Proposed production blueprint
            </Link>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Demo data stays fictional.
              <br />
              No licensed partner selected.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto w-full max-w-6xl px-5 py-5 text-xs leading-5 text-slate-400 sm:px-8">
            DEMO ONLY - no uploads, live quotes, carrier connections, purchases,
            payments, or personalized insurance advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
