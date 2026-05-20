# Architecture Documentation

## Overview
The application follows a simple layered architecture:
- presentation layer: React SPA
- application layer: Flask REST API
- persistence layer: SQLite database and upload storage
- integration layer: cloud AI OCR service

## C4 Context Diagram

```mermaid
flowchart LR
    User["Employee / Small Business User"] --> App["Travel Expense and Invoice Management Web Application"]
    App --> OCR["Cloud AI OCR Service"]
    App --> Records["Stored Reports and Invoices"]
```

How to present it:
- Explain who uses the system
- Explain that the web application is the main system boundary
- Show that OCR is an external dependency and data is persisted internally

## C4 Container Diagram

```mermaid
flowchart LR
    Browser["React SPA Container"] --> API["Flask REST API Container"]
    API --> DB["SQLite Database"]
    API --> Uploads["Upload Storage Folder"]
    API --> OCR["Cloud AI OCR API"]
```

How to present it:
- The browser runs the SPA
- The SPA calls the Flask REST API
- The Flask API stores structured data in SQLite
- Uploaded invoice files live in local storage
- OCR is an external service called by the backend

## C4 Component Diagram

```mermaid
flowchart TD
    subgraph Frontend
      Pages["Pages and Routes"]
      Services["Fetch Service Layer"]
      Auth["Auth Context"]
      Forms["Upload and Review Forms"]
    end

    subgraph Backend
      AuthRoutes["Auth Routes"]
      ReportRoutes["Report Routes"]
      InvoiceRoutes["Invoice Routes"]
      OCRService["OCR Service"]
      SummaryService["Summary Service"]
      Models["SQLAlchemy Models"]
    end

    Pages --> Services
    Pages --> Auth
    Pages --> Forms
    Services --> AuthRoutes
    Services --> ReportRoutes
    Services --> InvoiceRoutes
    InvoiceRoutes --> OCRService
    ReportRoutes --> SummaryService
    AuthRoutes --> Models
    ReportRoutes --> Models
    InvoiceRoutes --> Models
```

How to present it:
- Group frontend responsibilities first
- Then show the API route groups
- Emphasize that OCR and summary logic are isolated in service classes/functions
- Explain that models are the shared persistence layer

## Data Interaction Summary
- Frontend sends authenticated requests with a bearer token
- Backend validates the token and checks user ownership of reports and invoices
- File upload uses `multipart/form-data`
- OCR extraction happens on the backend side
- The frontend receives editable JSON data and updates it through `PUT` requests
- Summary totals are computed dynamically from stored invoices

## Why This Architecture Fits the Project
- simple enough for an individual academic project
- realistic enough to demonstrate modern full-stack development
- modular enough to explain clean separation of concerns
- easy to run locally and package with Docker
