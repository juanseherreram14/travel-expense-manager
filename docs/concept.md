# Concept Document

## Project Idea
The application digitizes the process of collecting and validating travel expenses. Instead of manually tracking receipts in email threads or spreadsheets, users create an expense report, attach invoice files, review extracted fields, and keep all relevant records in one interface.

## Problem and Motivation
Manual expense handling causes several recurring issues:
- employees forget invoice details or enter them inconsistently
- finance staff spend time checking totals, tax amounts, dates, and suppliers
- reports are hard to trace later when files are stored across folders or chats
- totals by category and currency are difficult to compute quickly

The proposed application reduces repetitive work by combining upload, OCR extraction, validation, storage, and history review in one workflow.

## Components and Relationships

### Frontend SPA
The React frontend provides the screens that the user interacts with:
- login and registration
- report dashboard
- report creation form
- invoice upload screen
- invoice review and editing screen
- report detail and summary view
- invoice history

### Backend API
The Flask backend exposes REST endpoints for authentication, reports, invoices, categories, and summaries.  
It validates incoming data, stores business entities in SQLite, manages uploaded files, and coordinates the OCR extraction process.

### Database
SQLite stores structured data for:
- users
- expense reports
- expense categories
- invoices

### Upload Storage
Invoice files are stored in a backend uploads folder. The database stores metadata and extracted invoice fields, while the file itself remains available for later viewing.

### OCR Service
The backend includes an OCR service layer that can call a cloud AI provider when an API key is configured.  
For local development and testing, the same service provides a fallback extraction mode so the end-to-end workflow remains functional.

## Typical Request Flow
1. The user logs into the SPA.
2. The user creates a travel expense report.
3. The user uploads an invoice or receipt file.
4. The backend stores the file and sends the content to the OCR service.
5. The OCR service returns extracted fields such as supplier, date, subtotal, tax, total, and category.
6. The backend stores the invoice draft and sends the extracted data back to the frontend.
7. The user reviews and corrects the values.
8. The report detail page shows totals and historical invoice records.

## Academic Suitability
This application is suitable for a university oral report because it demonstrates:
- a clear business problem
- a realistic SPA + backend architecture
- database interaction
- file upload handling
- external service integration
- testable business logic
- deployment readiness with Docker
