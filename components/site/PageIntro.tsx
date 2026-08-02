import type { ReactNode } from "react";

export interface PageIntroProps {
  eyebrow: string;
  title: string;
  children: ReactNode;
}

export function PageIntro({ eyebrow, title, children }: PageIntroProps) {
  return (
    <section className="border-b border-white/10">
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-[-0.04em] text-white sm:text-6xl">
          {title}
        </h1>
        <div className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
          {children}
        </div>
      </div>
    </section>
  );
}
