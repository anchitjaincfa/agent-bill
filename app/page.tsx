export default function Home() {
  return (
    <main className="page-shell" id="main-content">
      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">Private by design</p>
        <h1 id="page-title">Agent Bill</h1>
        <p className="hero-copy">
          The secure foundation is ready. Product workflows, data sources, and
          billing intelligence will land here without exposing the workspace to
          indexing or third-party services.
        </p>
        <ul className="status-list" aria-label="Foundation status">
          <li>
            <strong>Secure</strong>
            Nonced scripts and restrictive browser policies.
          </li>
          <li>
            <strong>Private</strong>
            Search indexing and external calls are disabled.
          </li>
          <li>
            <strong>Ready</strong>
            Typed, tested, and prepared for product work.
          </li>
        </ul>
      </section>
    </main>
  );
}
