# Coding Guidelines

## Purpose
These guidelines define how code should be written for the Travel Expense and Invoice Management Web Application.  
The goal is to keep the repository professional, maintainable, realistic, and easy to explain during a university oral presentation.

This project should look like a serious student implementation of a business web application, not like a generated template or an overengineered enterprise demo.

## Core Principles
- Prefer clarity over cleverness.
- Keep the MVP simple, but not messy.
- Use business-oriented names.
- Keep functions small and focused.
- Avoid abstractions that do not solve an actual problem yet.
- Add structure only when it improves readability or testability.
- Keep each file focused on one main responsibility.
- Write code that another student can understand quickly.

## Current Repository Structure
The current repository already separates frontend, backend, tests, and docs in a sensible way.  
For this MVP, the codebase stays slightly flatter than the ideal future structure so it remains easier to explain and navigate.

Current practical structure:

```text
backend/
  config.py
  extensions.py
  models/
  routes/
  services/
  tests/
  app.py

frontend/src/
  components/
  context/
  hooks/
  pages/
  services/
  utils/
  styles/
```

Preferred future structure when the project grows:
- Move backend code under `backend/app/`
- Split frontend components into `common/`, `layout/`, and feature folders such as `invoices/`
- Add `schemas/` and `utils/` subfolders in the backend when validation and helpers grow enough to justify it

Do not restructure just for aesthetics.  
Restructure only when a folder is becoming crowded or responsibilities are becoming unclear.

## Backend Guidelines

### Responsibilities
- Keep route files focused on HTTP handling.
- Keep business logic in services.
- Keep persistence logic in models.
- Keep validation helpers in utility modules when reused in more than one place.
- Avoid placing business logic directly in `app.py`.
- Avoid unnecessary layers such as `manager`, `controller`, `processor`, or `engine` unless they solve a real complexity problem.

### Naming
- Files: `snake_case.py`
- Functions: `snake_case`
- Variables: `snake_case`
- Classes: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- Models use singular business names such as `ExpenseReport` and `Invoice`
- API resources use plural nouns such as `/api/reports` and `/api/invoices`

Good examples:
- `create_expense_report`
- `get_report_by_id`
- `upload_invoice_file`
- `extract_invoice_fields`
- `calculate_report_summary`

Avoid:
- `handleData`
- `processStuff`
- `doMagic`
- `result2`
- `finalFinalData`

### API Response Style
Use a consistent JSON shape for new or refactored endpoints.

Preferred success shape:

```json
{
  "data": {
    "id": 1,
    "title": "Client visit to Quito",
    "status": "draft"
  },
  "message": "Expense report created successfully"
}
```

Preferred error shape:

```json
{
  "error": {
    "code": "INVALID_FILE_TYPE",
    "message": "The file type is not supported. Please upload a PDF, JPG, or PNG file."
  }
}
```

Important note:
- The current codebase still contains some older route responses.
- New endpoints and future refactors should converge toward the `data` and structured `error` format above.
- Do not mix several random response styles inside the same feature area.

### Comments and Docstrings
- Comment why, not what.
- Use docstrings for services or non-obvious functions.
- Avoid obvious comments like `# create variable` or `# return response`.

Good example:

```python
def extract_invoice_fields(file_path):
    """
    Extracts invoice fields from a stored document.

    The project supports heuristic parsing and optional AI-assisted OCR so
    the upload and review workflow can be demonstrated with or without a
    paid external service.
    """
```

## Frontend Guidelines

### Responsibilities
- Use functional React components.
- Keep API calls in `frontend/src/services`.
- Keep formatting helpers in `frontend/src/utils`.
- Keep page-level composition in `pages/`.
- Keep reusable UI in `components/`.
- Do not place unrelated UI logic in `App.jsx`.
- Avoid custom hooks unless they clearly reduce duplication and remain easy to explain.

### Naming
- Components and pages: `PascalCase.jsx`
- Services: `camelCase.js`
- Utility files: descriptive names such as `formatters.js`, `currency.js`, or `dates.js`
- Functions and variables: `camelCase`
- Constants: `UPPER_SNAKE_CASE`

Good examples:
- `InvoiceForm`
- `ReportSummaryCard`
- `fetchReports`
- `selectedFile`
- `isUploadingInvoice`
- `validationErrors`

Avoid:
- `Component1`
- `DataBox`
- `MagicUploader`
- `handleClick2`
- `stuff`

### React Component Order
Use this order when practical:
1. Imports
2. Small constants
3. Component function
4. State declarations
5. Derived values
6. Event handlers
7. Effects
8. Return JSX
9. Export

Not every component needs every section, but avoid mixing them randomly.

### Component Size
- Prefer keeping components under roughly 250 lines when practical.
- If a component grows too much, extract a real subcomponent, not a vague helper.
- Avoid “configuration object” APIs when explicit props are clearer.

### Frontend Comments
- Do not comment every JSX block.
- Use comments only for non-obvious business behavior.
- Prefer meaningful names over explanatory comments.

## Testing Guidelines

### Backend
- Keep tests deterministic.
- Prefer service-level tests when business logic can be isolated.
- Test file validation, report creation, invoice update, extraction behavior, and report summaries.
- Use descriptive test names such as:
  - `test_create_report_returns_created_report`
  - `test_invalid_file_type_is_rejected`
  - `test_report_summary_includes_tax_and_total`

### Frontend
- Test forms, loading states, validation messages, and empty states.
- Avoid over-testing implementation details.
- Focus on behavior the user can observe.

## Error Handling
- Backend errors should return clear, structured messages.
- Frontend errors should be human-readable.
- Do not expose stack traces in the UI.
- Validation should prevent invalid saves where possible.
- Use early returns for validation and error handling.

## Formatting Rules
- Use English in code identifiers.
- Keep user-facing labels in English unless the project explicitly switches languages.
- Use consistent indentation.
- Avoid long lines and deeply nested conditionals.
- Prefer early returns.
- Use ISO dates internally.
- Store money as numbers, not strings, unless there is a strong reason not to.

## Business Terminology
Use these terms consistently:
- expense report
- invoice
- receipt
- supplier
- invoice date
- tax amount
- total amount
- category
- travel destination

Avoid mixing synonyms randomly across code and UI.

## Code Realism Rules
Avoid patterns that make the repository look generated:
- too many generic helpers
- too many empty layers
- random “AI” terminology in technical names
- fake enterprise patterns with no real need
- repeated placeholder sample data
- overenthusiastic marketing copy

Use realistic sample data instead:
- `Client visit to Quito`
- `Airport taxi receipt`
- `Hotel invoice`
- `Meals with client`
- `Office supplies during trip`

## Suggested Commit Style
Use logical, human commit messages such as:
- `chore: initialize project structure`
- `feat: add expense report API`
- `feat: add invoice upload flow`
- `feat: add report summary calculation`
- `test: add backend tests for invoices`
- `chore: add Docker configuration`
- `docs: add architecture and setup documentation`

Do not invent fake commit history for presentation purposes.

## Lightweight Enforcement
This repository currently enforces consistency through lightweight, low-friction rules:
- `.editorconfig` for indentation and newline conventions
- `pytest` for backend behavior
- `vitest` for frontend behavior
- `vite build` to catch frontend integration issues
- written guidelines in this document and the README

Recommended manual check before merging or presenting:
- route logic stays thin
- new business rules live in services
- component names use business language
- no unused placeholder code is introduced
- tests still pass
- UI text remains plain and professional
