import Link from "next/link";
import type { ReactNode } from "react";

const primaryLinks = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/glossary", label: "Glossary" },
  { href: "/about-this-demo", label: "About this demo" },
] as const;

export interface SiteShellProps {
  children: ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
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
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    className="inline-flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                    href={link.href}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {children}

      <footer className="border-t border-white/10 bg-slate-950">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="text-lg font-black">Agent Bill</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
              A fictional, educational insurance-comparison demo. It is not a
              quote, recommendation, or offer to buy or sell insurance.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-white">Learn</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <Link className="hover:text-white" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-bold text-white">Project</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link className="hover:text-white" href="/blueprint">
                  Proposed production blueprint
                </Link>
              </li>
              <li>Demo data stays fictional</li>
              <li>No licensed partner selected</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto w-full max-w-6xl px-5 py-5 text-xs leading-5 text-slate-500 sm:px-8">
            DEMO ONLY - no uploads, live quotes, carrier connections, purchases,
            payments, or personalized insurance advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
