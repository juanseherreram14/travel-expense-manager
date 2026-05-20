# Wireframes

These low-fidelity wireframes are designed for oral presentation clarity. They focus on workflow and layout instead of final styling.

## 1. Dashboard / Report List

```text
+----------------------------------------------------------------------------------+
| Travel Expense Manager                              [Create Report] [History]     |
| Welcome back, User                                                                |
+----------------------------------------------------------------------------------+
| Reports created | Submitted reports | Invoices stored                            |
+----------------------------------------------------------------------------------+
| Title              Destination      Dates              Status      Invoices Open  |
| Quito Conference   Quito            20/05 - 24/05      Draft       3       [>]   |
| Client Visit       Guayaquil        03/06 - 05/06      Submitted   2       [>]   |
+----------------------------------------------------------------------------------+
```

## 2. Create Travel Expense Report

```text
+-------------------------------------------------------------------------------+
| New Travel Expense Report                                                     |
|-------------------------------------------------------------------------------|
| Report Title:        [_______________________________________________]        |
| Trip Purpose:        [_______________________________________________]        |
| Destination:         [________________]  Status: [ Draft v ]                  |
| Start Date:          [____-__-__]      End Date: [____-__-__]                 |
| Notes:               [_______________________________________________]        |
|                      [_______________________________________________]        |
|                                                       [Create Report]         |
+-------------------------------------------------------------------------------+
```

## 3. Invoice Upload and Processing

```text
+-------------------------------------------------------------------------------+
| Report: Quito Conference                                      [Back to Report] |
|-------------------------------------------------------------------------------|
| Upload invoice or receipt                                                       |
| [ Drag file here or choose file ]                                              |
| Accepted: PDF, JPG, JPEG, PNG                                                  |
|                                                                               |
| Selected file: hotel_receipt.png                                               |
|                                                          [Upload and Extract]  |
+-------------------------------------------------------------------------------+
```

## 4. Review and Edit Extracted Invoice Data

```text
+--------------------------------------+----------------------------------------+
| Review OCR                           | Review and edit fields                 |
|--------------------------------------|----------------------------------------|
| File name: receipt.png               | Supplier Name: [____________________] |
| Extraction status: success           | Invoice Number:[____________________] |
| OCR confidence: 0.88                 | Invoice Date:  [____-__-__]          |
| [Open uploaded file]                 | Currency:      [USD_______________]  |
|                                      | Subtotal:      [____________________] |
|                                      | Tax / VAT:     [____________________] |
|                                      | Total:         [____________________] |
|                                      | Category:      [Meals v]              |
|                                      |                     [Save Invoice]    |
+--------------------------------------+----------------------------------------+
```

## 5. Report Detail with Totals

```text
+----------------------------------------------------------------------------------+
| Quito Conference                                                [Upload Invoice] |
| Purpose: Attend conference                                      Status: Draft    |
| Destination: Quito      Dates: 20/05 - 24/05    Notes: Presentation trip        |
+----------------------------------------------------------------------------------+
| Invoices | Overall Total | Currencies                                            |
+----------------------------------------------------------------------------------+
| Supplier       Category      Date         Total        Status      Review Delete  |
| Hotel Central  Lodging       22/05/2026   112.00 USD   success     [ ]    [ ]    |
| Cafe Aroma     Meals         22/05/2026    22.40 USD   success     [ ]    [ ]    |
+----------------------------------------------------------------------------------+
| Summary by Category         | Summary by Currency                                |
| Lodging: 112.00 USD         | USD: 134.40                                        |
| Meals: 22.40 USD            |                                                   |
+----------------------------------------------------------------------------------+
```
