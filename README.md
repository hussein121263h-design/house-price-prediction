# House Price Prediction

An end-to-end machine-learning web app: a cleaned Kaggle dataset of Indian
property listings feeds a scikit-learn regression pipeline, served by a
FastAPI backend and consumed by a React + TypeScript frontend so a user can
enter property details and get an instant price estimate.

## Overview

1. **`notebooks/house_price_model.ipynb`** — loads the raw listings, cleans
   messy text fields (price, area, floor), engineers features, trains and
   compares two regression models, evaluates them, and exports the winning
   model as `house_price.pkl`.
2. **`backend/`** — a FastAPI service that loads `house_price.pkl` once at
   startup and exposes `POST /predict` and `GET /health`.
3. **`frontend/`** — a React + TypeScript (Vite) form where a user enters
   property details and is routed to a result page showing the predicted
   price.

## Architecture

```
┌──────────────┐        POST /predict        ┌───────────────┐        predict()        ┌────────────────────┐
│  React app   │  ───────────────────────▶   │   FastAPI     │  ───────────────────▶   │  sklearn Pipeline  │
│ (Vite, :5173)│  ◀───────────────────────    │  (:8000)      │  ◀───────────────────   │  (house_price.pkl) │
└──────────────┘     {"predicted_price"}      └───────────────┘        log1p price      └────────────────────┘
                                                                                                    ▲
                                                                                                    │ joblib.dump
                                                                                       ┌────────────────────────┐
                                                                                       │  Jupyter notebook       │
                                                                                       │  (clean, train, eval)   │
                                                                                       └────────────────────────┘
```

## Tech stack

| Layer      | Tech                                                        |
|------------|--------------------------------------------------------------|
| Modeling   | Python 3.11, pandas, scikit-learn, joblib, matplotlib/seaborn |
| Backend    | FastAPI, Pydantic v2, pydantic-settings, uvicorn, pytest      |
| Frontend   | React 19, TypeScript, Vite, react-router-dom                 |

## Project structure

```
├── notebooks/
│   ├── house_price_model.ipynb   # cleaning, EDA, training, evaluation, export
│   └── data/house_prices.csv     # raw dataset (not committed, see below)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, lifespan model loading
│   │   ├── api/routes/prediction.py   # GET /health, POST /predict
│   │   ├── core/config.py             # settings from .env
│   │   ├── schemas/prediction.py      # request/response models
│   │   └── services/                  # preprocessing.py, inference.py
│   ├── models/house_price.pkl         # exported pipeline (from the notebook)
│   ├── models/locations.json          # allowed location values
│   ├── tests/test_prediction.py
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/predictionClient.ts
        ├── components/PredictionForm.tsx
        ├── pages/HomePage.tsx | ResultPage.tsx | NotFoundPage.tsx
        └── types/prediction.ts
```

## Dataset

[**House Price** by Juhi Bhojani](https://www.kaggle.com/datasets/juhibhojani/house-price) —
~187,000 real property listings from India (`house_prices.csv`).

To reproduce the notebook from scratch:

```bash
pip install kaggle
# Kaggle → Settings → API → "Create New Token", place kaggle.json in ~/.kaggle/
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

(The CSV is already present locally in this project under `archive/` /
`notebooks/data/` but is excluded from git via `.gitignore` because it's
~100MB — regenerate it with the command above after cloning.)

## Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
# API docs: http://localhost:8000/docs
```

Run tests:

```bash
pytest
```

### Backend environment variables (`backend/.env`)

| Variable       | Default                          | Description                          |
|----------------|-----------------------------------|---------------------------------------|
| `CORS_ORIGINS` | `["http://localhost:5173"]`      | Origins allowed to call the API       |

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
# App: http://localhost:5173
```

### Frontend environment variables (`frontend/.env`)

| Variable              | Default                  | Description                  |
|------------------------|---------------------------|-------------------------------|
| `VITE_API_BASE_URL`   | `http://localhost:8000`  | Base URL of the FastAPI backend |

## API reference

### `GET /health`

```bash
curl http://localhost:8000/health
# {"status": "ok"}
```

### `POST /predict`

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "location": "thane",
    "carpet_area_sqft": 650,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East"
  }'
# {"predicted_price": 9217329.73}
```

## Model metrics

Two models were trained on `log1p(price)` and compared on a held-out 20%
test split (see the notebook, section 2.5, for the full comparison and
predicted-vs-actual plot):

| Model              | MAE (₹)     | RMSE (₹)    | R²    |
|---------------------|-------------|-------------|-------|
| LinearRegression     | unstable (extreme extrapolation with 130+ one-hot columns) | — | negative |
| **RandomForestRegressor** (chosen) | **1,208,921** | **3,346,910** | **0.921** |

`RandomForestRegressor` (`n_estimators=150, max_depth=14, min_samples_leaf=3`)
was selected: it captures the non-linear interactions between location, area
and furnishing far better than a linear model, and the depth/leaf limits keep
the exported pipeline at ~43MB instead of 200MB+.

## Screenshots

**Home — prediction form**

![Home page](docs/screenshots/home.png)

**Result — predicted price**

![Result page](docs/screenshots/result.png)

## Running the full app

1. Start the backend: `cd backend && uvicorn app.main:app --reload` (port 8000)
2. Start the frontend: `cd frontend && npm run dev` (port 5173)
3. Open http://localhost:5173, fill in the form, submit, and see the
   predicted price.
