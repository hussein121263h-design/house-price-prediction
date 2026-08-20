import pytest
from fastapi.testclient import TestClient

from app.main import app

VALID_PAYLOAD = {
    "location": "thane",
    "carpet_area_sqft": 650,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East",
}


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_predict_happy_path(client):
    response = client.post("/predict", json=VALID_PAYLOAD)
    assert response.status_code == 200
    body = response.json()
    assert "predicted_price" in body
    assert body["predicted_price"] > 0


def test_predict_invalid_input(client):
    bad_payload = dict(VALID_PAYLOAD)
    bad_payload["carpet_area_sqft"] = -100
    response = client.post("/predict", json=bad_payload)
    assert response.status_code == 422
