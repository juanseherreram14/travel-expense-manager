def test_register_login_success(client):
    register_response = client.post(
        "/api/auth/register",
        json={
            "name": "Maria",
            "email": "maria@example.com",
            "password": "pass1234",
        },
    )

    assert register_response.status_code == 201
    register_body = register_response.get_json()
    assert register_body["user"]["email"] == "maria@example.com"
    assert register_body["token"]

    login_response = client.post(
        "/api/auth/login",
        json={"email": "maria@example.com", "password": "pass1234"},
    )
    assert login_response.status_code == 200
    assert login_response.get_json()["user"]["name"] == "Maria"
