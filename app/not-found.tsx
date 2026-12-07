import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap page-head" aria-labelledby="nf-title" style={{ minHeight: "50svh" }}>
      <h1 id="nf-title">This page could not be found</h1>
      <p className="lead">It may not be published yet, or the link may contain an error.</p>
      <div className="btn-row" style={{ marginTop: "var(--s-6)" }}>
        <Link className="btn btn--primary" href="/">
          Go to the home page
        </Link>
        <Link className="btn btn--secondary" href="/info/">
          See event info
        </Link>
      </div>
    </section>
  );
}
