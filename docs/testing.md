# Testing Strategy

## Goal
The project uses a lightweight testing strategy focused on core business behavior.  
The test suite should be small enough to maintain during the university project, but strong enough to demonstrate that the main workflows work reliably.

## Backend Tests
Backend tests use `pytest`.

Current focus:
- authentication
- report creation and listing
- invoice upload
- invalid file rejection
- invoice update and deletion
- extraction logic for realistic invoice text
- summary calculation

Test characteristics:
- deterministic
- readable
- small fixtures
- no dependence on external OCR services

Run backend tests:

```bash
cd backend
source .venv/bin/activate
pytest
```

## Frontend Tests
Frontend tests use `Vitest` and `Testing Library`.

Current focus:
- dashboard rendering
- upload screen rendering
- invoice review loading state
- invoice form rendering
- drag-and-drop upload behavior

Test characteristics:
- user-visible behavior first
- minimal mocking
- no over-testing of implementation details

Run frontend tests:

```bash
cd frontend
npm test
```

## Build Verification
The frontend should also compile successfully as part of the quality check:

```bash
cd frontend
npm run build
```

## Recommended Naming Pattern
Good backend examples:
- `test_create_report_returns_created_report`
- `test_invalid_file_type_is_rejected`
- `test_report_summary_includes_tax_and_total`
- `test_invoice_can_be_updated_after_extraction`

Good frontend examples:
- `renders_dashboard_with_recent_reports`
- `shows_upload_error_for_invalid_file`
- `renders_invoice_review_fields`

Avoid vague names like:
- `test_1`
- `test_success`
- `test_data`
- `test_api`

## What Not To Test Excessively
- internal implementation details of presentational components
- trivial getter-style helpers
- every Tailwind class
- third-party library behavior

## Presentation Value
For the oral presentation, the test suite demonstrates that:
- the backend API supports the main business workflow
- invoice uploads are validated
- extracted data can be reviewed and updated
- report totals are calculated correctly
- the frontend shows the main screens and important UI states
