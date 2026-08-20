import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page">
      <div className="card result-card">
        <div className="result-icon">🔍</div>
        <h1>404</h1>
        <p className="subtitle">Page not found.</p>
        <Link className="back-link" to="/">
          &larr; Back to home
        </Link>
      </div>
    </main>
  );
}
