"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-shell" id="main-content">
      <section
        aria-labelledby="error-title"
        aria-live="assertive"
        className="hero"
        role="alert"
      >
        <p className="eyebrow">Something went wrong</p>
        <h1 id="error-title">We could not load this page.</h1>
        <p className="hero-copy">
          Try the request again. If the problem continues, report the error
          digest without including private workspace data.
        </p>
        <div className="error-actions">
          <button className="button" onClick={reset} type="button">
            Try again
          </button>
          <Link className="button button-secondary" href="/">
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
