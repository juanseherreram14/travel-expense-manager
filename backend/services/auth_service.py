from functools import wraps

from flask import current_app, g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from extensions import db
from models import User


def _serializer():
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"])


def generate_auth_token(user_id):
    return _serializer().dumps({"user_id": user_id})


def get_user_from_token(token):
    serializer = _serializer()
    try:
        payload = serializer.loads(
            token,
            max_age=current_app.config["TOKEN_MAX_AGE_SECONDS"],
        )
    except (BadSignature, SignatureExpired):
        return None
    return db.session.get(User, payload.get("user_id"))


def auth_required(view_func):
    @wraps(view_func)
    def wrapped(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Authentication required."}), 401

        token = auth_header.split(" ", 1)[1]
        user = get_user_from_token(token)
        if not user:
            return jsonify({"error": "Invalid or expired token."}), 401

        g.current_user = user
        return view_func(*args, **kwargs)

    return wrapped
