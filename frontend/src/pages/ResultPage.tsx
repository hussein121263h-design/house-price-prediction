import { Link, useLocation, Navigate } from "react-router-dom";

function formatPrice(price: number): string {
  if (price >= 1e7) return `₹ ${(price / 1e7).toFixed(2)} Cr`;
  if (price >= 1e5) return `₹ ${(price / 1e5).toFixed(2)} Lac`;
  return `₹ ${price.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const predictedPrice = (location.state as { predictedPrice?: number } | null)
    ?.predictedPrice;

  if (predictedPrice === undefined) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="page">
      <div className="card result-card">
        <div className="result-icon">💰</div>
        <p className="result-label">Estimated Price</p>
        <p className="predicted-price">{formatPrice(predictedPrice)}</p>
        <p className="subtitle">
          Based on the property details you provided.
        </p>
        <Link className="back-link" to="/">
          &larr; Predict another property
        </Link>
      </div>
    </main>
  );
}
