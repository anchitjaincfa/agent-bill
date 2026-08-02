"use client";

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
      <section className="hero" aria-labelledby="error-title">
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
          <a className="button button-secondary" href="/">
            Return home
          </a>
        </div>
      </section>
    </main>
  );
}
