import PredictionForm from "../components/PredictionForm";

export default function HomePage() {
  return (
    <main className="page">
      <div className="card">
        <div className="card-icon">🏠</div>
        <h1>House Price Prediction</h1>
        <p className="subtitle">
          Enter the property details below to get an estimated price.
        </p>
        <PredictionForm />
      </div>
    </main>
  );
}
