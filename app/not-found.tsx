import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell" id="main-content">
      <section className="hero" aria-labelledby="not-found-title">
        <p className="eyebrow">404</p>
        <h1 id="not-found-title">That page is not here.</h1>
        <p className="hero-copy">
          The address may be outdated, or the page may not have been built yet.
        </p>
        <div className="error-actions">
          <Link className="button" href="/">
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
