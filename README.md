# Travel Expense and Invoice Management Web Application

Single Page Application for creating travel expense reports, uploading invoices or receipts, extracting invoice data, reviewing corrected values, and viewing summaries and invoice history.  
This repository is prepared as a university Software Development project and includes frontend, backend, tests, Docker files, and project documentation.

## Project Overview
The application supports a realistic internal workflow for employees and small businesses that need to register travel expenses and organize invoice records in one place.

The main business flow is:
1. Create an expense report
2. Upload one or more invoices or receipts
3. Extract or infer key invoice fields
4. Review and correct the extracted values
5. Save the invoice records
6. Check totals and report history

## Problem Statement
Travel expense handling is often manual and inconsistent. Users frequently collect receipts in scattered folders, re-enter values into spreadsheets, and spend extra time validating supplier names, dates, tax amounts, totals, and categories.

This project centralizes that process in a small full-stack web application that is easier to demonstrate and easier to explain during an oral presentation.

## Stack
- Frontend: React, Vite, React Router, Tailwind CSS, Fetch API
- Backend: Flask, SQLAlchemy, SQLite
- Testing: pytest, Vitest, Testing Library
- Deployment tooling: Docker, Docker Compose

## Features
- User registration and login
- Expense report creation and editing
- Invoice or receipt upload
- Heuristic and AI-assisted invoice extraction
- Invoice review and correction
- Report totals by category and currency
- Invoice history across reports
- Responsive internal-tool style interface

## Repository Structure
```text
backend/     Flask API, models, routes, services, backend tests
frontend/    React SPA, reusable UI components, frontend tests
docs/        Concept, architecture, wireframes, testing, coding guidelines
```

## Local Development

### 1. Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The backend runs at `http://localhost:5001`.

Optional OCR environment variables:
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `OPENAI_BASE_URL`

If no OCR API key is configured, the app falls back to deterministic extraction so the workflow remains demoable.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

Set `VITE_API_URL` if your backend is not running on `http://localhost:5001`.

## Docker Compose
```bash
docker compose up --build
```

This starts:
- `frontend` on port `5173`
- `backend` on port `5000`
- a persistent SQLite volume
- a persistent uploads volume

## Tests

### Backend
```bash
cd backend
pytest
```

### Frontend
```bash
cd frontend
npm test
```

### Frontend Build Verification
```bash
npm run build
```

Detailed testing notes are documented in [docs/testing.md](./docs/testing.md).

## API Endpoints

Authentication:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Reports:
- `POST /api/reports`
- `GET /api/reports`
- `GET /api/reports/:id`
- `PUT /api/reports/:id`
- `DELETE /api/reports/:id`
- `GET /api/reports/:id/summary`

Invoices:
- `POST /api/reports/:id/invoices`
- `GET /api/reports/:id/invoices`
- `GET /api/invoices`
- `GET /api/invoices/:id`
- `PUT /api/invoices/:id`
- `DELETE /api/invoices/:id`

Reference data:
- `GET /api/categories`

## Demo Scenario
1. Register a new user from the login page.
2. Create a report such as `Quito Client Visit`.
3. Upload a sample hotel or taxi receipt.
4. Review extracted fields and correct category or totals.
5. Return to the report details page and explain the summary totals.
6. Open invoice history to show cross-report traceability.

## Documentation
- [Project Concept](./docs/concept.md)
- [Architecture](./docs/architecture.md)
- [Wireframes](./docs/wireframes.md)
- [Testing Strategy](./docs/testing.md)
- [Coding Guidelines](./docs/coding_guidelines.md)

## Coding Guidelines
The repository follows a lightweight coding standard focused on:
- clarity over cleverness
- business-oriented naming
- thin route files and focused service modules
- reusable frontend components without over-abstraction
- realistic, maintainable code for a university MVP

The full guideline is documented in [docs/coding_guidelines.md](./docs/coding_guidelines.md).

## Known Limitations
- API response formats are not fully standardized yet across every route
- SQLite is used for simplicity rather than concurrency or scale
- OCR accuracy depends on document quality and configured provider support
- there is no approval workflow or role-based access control yet
- export is currently lightweight rather than production-grade

## Future Improvements
- standardize all API responses under a single `data` and `error` format
- move backend code under `backend/app/` if the codebase grows further
- add stronger schema-level validation for invoices and reports
- support CSV or Excel summary export
- add manager or finance approval workflow
- improve multi-currency reporting
- deploy to a small cloud environment for demonstration

## Presentation Code Excerpts
Recommended short code snippets for the oral presentation:
- React upload form in `frontend/src/components/FileUploadPanel.jsx`
- Fetch service in `frontend/src/services/invoiceService.js`
- Flask upload route in `backend/routes/invoices.py`
- OCR normalization service in `backend/services/ocr_service.py`
- Pytest API tests in `backend/tests/test_invoices.py`
- `docker-compose.yml`
