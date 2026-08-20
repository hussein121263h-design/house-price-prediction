import numpy as np
import joblib

from app.core.config import settings
from app.schemas.prediction import PredictionRequest
from app.services.preprocessing import request_to_dataframe

_model = None


def load_model():
    global _model
    _model = joblib.load(settings.model_path)
    return _model


def get_model():
    if _model is None:
        raise RuntimeError("Model not loaded yet")
    return _model


def predict_price(request: PredictionRequest) -> float:
    df = request_to_dataframe(request)
    log_price = get_model().predict(df)[0]
    return float(np.expm1(log_price))
