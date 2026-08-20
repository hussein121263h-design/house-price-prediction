import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { predictPrice } from "../api/predictionClient";
import locations from "../locations.json";
import type { PredictionRequest } from "../types/prediction";

const FURNISHING_OPTIONS = ["Unfurnished", "Semi-Furnished", "Furnished"];
const TRANSACTION_OPTIONS = ["Resale", "New Property", "Other", "Rent/Lease"];
const OWNERSHIP_OPTIONS = [
  "Freehold",
  "Co-operative Society",
  "Power Of Attorney",
  "Leasehold",
];
const FACING_OPTIONS = [
  "East",
  "West",
  "North",
  "South",
  "North - East",
  "North - West",
  "South - East",
  "South -West",
];

function formatLocationLabel(location: string): string {
  if (location === "other") return "Other";
  return location
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const initialForm = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "",
  balcony: "",
  furnishing: FURNISHING_OPTIONS[0],
  transaction: TRANSACTION_OPTIONS[0],
  ownership: OWNERSHIP_OPTIONS[0],
  facing: FACING_OPTIONS[0],
};

export default function PredictionForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validate(): boolean {
    const nextErrors: Record<string, string> = {};

    if (!form.location) nextErrors.location = "Please select a location.";

    const area = Number(form.carpet_area_sqft);
    if (!form.carpet_area_sqft || Number.isNaN(area) || area <= 0) {
      nextErrors.carpet_area_sqft = "Area must be a number greater than 0.";
    }

    if (form.floor_num === "" || Number.isNaN(Number(form.floor_num))) {
      nextErrors.floor_num = "Floor is required.";
    }

    if (
      form.bathroom === "" ||
      Number.isNaN(Number(form.bathroom)) ||
      Number(form.bathroom) < 0
    ) {
      nextErrors.bathroom = "Bathrooms must be 0 or more.";
    }

    if (
      form.balcony === "" ||
      Number.isNaN(Number(form.balcony)) ||
      Number(form.balcony) < 0
    ) {
      nextErrors.balcony = "Balconies must be 0 or more.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    const payload: PredictionRequest = {
      location: form.location,
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      furnishing: form.furnishing,
      transaction: form.transaction,
      ownership: form.ownership,
      facing: form.facing,
    };

    setLoading(true);
    try {
      const result = await predictPrice(payload);
      navigate("/result", { state: { predictedPrice: result.predicted_price } });
    } catch {
      setApiError(
        "Could not reach the prediction service. Please check that the backend is running and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="prediction-form" onSubmit={handleSubmit} noValidate>
      <p className="section-title">Location &amp; Area</p>
      <div className="field">
        <label htmlFor="location">Location</label>
        <select
          id="location"
          name="location"
          value={form.location}
          onChange={handleChange}
        >
          <option value="">Select a location</option>
          {(locations as string[])
            .slice()
            .sort((a, b) => formatLocationLabel(a).localeCompare(formatLocationLabel(b)))
            .map((loc) => (
              <option key={loc} value={loc}>
                {formatLocationLabel(loc)}
              </option>
            ))}
        </select>
        {errors.location && <p className="error">{errors.location}</p>}
      </div>

      <div className="field">
        <label htmlFor="carpet_area_sqft">Carpet area (sqft)</label>
        <input
          id="carpet_area_sqft"
          name="carpet_area_sqft"
          type="number"
          min="1"
          placeholder="e.g. 850"
          value={form.carpet_area_sqft}
          onChange={handleChange}
        />
        {errors.carpet_area_sqft && (
          <p className="error">{errors.carpet_area_sqft}</p>
        )}
      </div>

      <p className="section-title">Rooms</p>
      <div className="field-row">
        <div className="field">
          <label htmlFor="floor_num">Floor number</label>
          <input
            id="floor_num"
            name="floor_num"
            type="number"
            value={form.floor_num}
            onChange={handleChange}
          />
          {errors.floor_num && <p className="error">{errors.floor_num}</p>}
        </div>

        <div className="field">
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            name="bathroom"
            type="number"
            min="0"
            value={form.bathroom}
            onChange={handleChange}
          />
          {errors.bathroom && <p className="error">{errors.bathroom}</p>}
        </div>

        <div className="field">
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            name="balcony"
            type="number"
            min="0"
            value={form.balcony}
            onChange={handleChange}
          />
          {errors.balcony && <p className="error">{errors.balcony}</p>}
        </div>
      </div>

      <p className="section-title">Property Details</p>
      <div className="field-row">
        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select
            id="furnishing"
            name="furnishing"
            value={form.furnishing}
            onChange={handleChange}
          >
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="transaction">Transaction</label>
          <select
            id="transaction"
            name="transaction"
            value={form.transaction}
            onChange={handleChange}
          >
            {TRANSACTION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select
            id="ownership"
            name="ownership"
            value={form.ownership}
            onChange={handleChange}
          >
            {OWNERSHIP_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select
            id="facing"
            name="facing"
            value={form.facing}
            onChange={handleChange}
          >
            {FACING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {apiError && <p className="error api-error">{apiError}</p>}

      <button type="submit" disabled={loading}>
        {loading && <span className="spinner" />}
        {loading ? "Predicting..." : "Predict price"}
      </button>
    </form>
  );
}
