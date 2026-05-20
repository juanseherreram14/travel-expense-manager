def test_create_report_success(client, auth_headers):
    response = client.post(
        "/api/reports",
        headers=auth_headers,
        json={
            "title": "Client Visit",
            "trip_purpose": "Meet with supplier",
            "destination": "Guayaquil",
            "start_date": "2026-06-01",
            "end_date": "2026-06-03",
            "status": "Submitted",
            "notes": "Bring brochures",
        },
    )

    assert response.status_code == 201
    body = response.get_json()
    assert body["report"]["title"] == "Client Visit"


def test_get_reports_list(client, auth_headers, report_id):
    response = client.get("/api/reports", headers=auth_headers)
    assert response.status_code == 200
    body = response.get_json()
    assert len(body["reports"]) == 1
    assert body["reports"][0]["id"] == report_id
