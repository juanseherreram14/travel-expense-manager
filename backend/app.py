from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from sqlalchemy import text

from config import Config
from extensions import db
from models import seed_categories
from routes.auth import auth_bp
from routes.invoices import invoices_bp
from routes.reports import reports_bp


def _ensure_sqlite_column(connection, table_name, column_name, column_definition):
    columns = connection.execute(text(f"PRAGMA table_info({table_name})")).fetchall()
    existing_names = {column[1] for column in columns}
    if column_name not in existing_names:
        connection.execute(
            text(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {column_definition}")
        )


def run_lightweight_migrations():
    engine = db.engine
    if engine.url.get_backend_name() != "sqlite":
        return

    with engine.begin() as connection:
        _ensure_sqlite_column(connection, "expense_reports", "employee_name", "VARCHAR(150)")
        _ensure_sqlite_column(connection, "expense_reports", "department", "VARCHAR(120)")
        _ensure_sqlite_column(connection, "expense_reports", "currency", "VARCHAR(10)")
        _ensure_sqlite_column(connection, "invoices", "payment_method", "VARCHAR(120)")
        _ensure_sqlite_column(connection, "invoices", "notes", "TEXT")


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_object(Config)

    if test_config:
        app.config.update(test_config)

    Path(app.config["UPLOAD_FOLDER"]).mkdir(parents=True, exist_ok=True)
    database_uri = app.config["SQLALCHEMY_DATABASE_URI"]
    if database_uri.startswith("sqlite:///"):
        db_path = Path(database_uri.replace("sqlite:///", ""))
        db_path.parent.mkdir(parents=True, exist_ok=True)

    CORS(
        app,
        resources={r"/api/*": {"origins": [app.config["FRONTEND_ORIGIN"]]}},
    )
    db.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(invoices_bp)

    @app.get("/api/health")
    def health_check():
        return jsonify({"status": "ok"})

    @app.get("/uploads/<path:filename>")
    def uploaded_file(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    @app.errorhandler(413)
    def request_entity_too_large(_error):
        return jsonify({"error": "The uploaded file is too large."}), 413

    with app.app_context():
        db.create_all()
        run_lightweight_migrations()
        seed_categories(db)

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
