export default function Home() {
  return (
    <main className="page-shell" id="main-content">
      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">Fictional insurance comparison</p>
        <h1 id="page-title">See how your priorities change the order.</h1>
        <p className="hero-copy">
          Agent Bill is a transparent prototype for comparing sample insurance
          offers. Adjust explicit priorities and see exactly why the fictional
          ordering changes.
        </p>
        <ul className="status-list" aria-label="Prototype principles">
          <li>
            <strong>Transparent</strong>
            Every ordering change is tied to a visible priority.
          </li>
          <li>
            <strong>Fictional</strong>
            Companies, prices, and offers are sample data only.
          </li>
          <li>
            <strong>Private</strong>
            Indexing and third-party browser services are disabled.
          </li>
        </ul>
      </section>
    </main>
  );
}
