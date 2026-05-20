from pathlib import Path
import sys

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app
from extensions import db
from models import ExpenseCategory


@pytest.fixture()
def app(tmp_path):
    database_path = tmp_path / "test.db"
    uploads_path = tmp_path / "uploads"
    application = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": f"sqlite:///{database_path}",
            "UPLOAD_FOLDER": str(uploads_path),
            "SECRET_KEY": "test-secret",
            "OPENAI_API_KEY": None,
        }
    )

    with application.app_context():
        yield application
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def auth_headers(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "pass1234",
        },
    )
    token = response.get_json()["token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def category_id(app):
    with app.app_context():
        category = ExpenseCategory.query.filter_by(name="Meals").first()
        return category.id


@pytest.fixture()
def report_id(client, auth_headers):
    response = client.post(
        "/api/reports",
        headers=auth_headers,
        json={
            "title": "Quito Conference",
            "trip_purpose": "Attend a software conference",
            "destination": "Quito",
            "start_date": "2026-05-20",
            "end_date": "2026-05-24",
            "status": "Draft",
            "notes": "Presentation trip",
        },
    )
    return response.get_json()["report"]["id"]

