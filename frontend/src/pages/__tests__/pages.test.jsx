import { MemoryRouter, Route, Routes } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";

import DashboardPage from "../DashboardPage";
import ReviewInvoicePage from "../ReviewInvoicePage";
import UploadInvoicePage from "../UploadInvoicePage";

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({
    token: "fake-token",
    user: { id: 1, name: "Test User" },
    loading: false,
    isAuthenticated: true,
  }),
}));

vi.mock("../../services/reportService", () => ({
  getReports: vi.fn(),
  getReport: vi.fn(),
}));

vi.mock("../../services/invoiceService", () => ({
  getInvoiceHistory: vi.fn(),
  uploadInvoice: vi.fn(),
  getInvoice: vi.fn(),
}));

vi.mock("../../services/categoryService", () => ({
  getCategories: vi.fn(),
}));

const { getReports, getReport } = await import("../../services/reportService");
const { getInvoice, getInvoiceHistory } = await import("../../services/invoiceService");
const { getCategories } = await import("../../services/categoryService");

describe("page rendering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders dashboard with fetched reports", async () => {
    getReports.mockResolvedValue({
      reports: [
        {
          id: 1,
          title: "Conference Report",
          employee_name: "Test User",
          destination: "Quito",
          start_date: "2026-05-20",
          end_date: "2026-05-22",
          status: "Draft",
          invoice_count: 2,
          created_at: "2026-05-20T10:00:00",
        },
      ],
    });
    getInvoiceHistory.mockResolvedValue({
      invoices: [
        { id: 10, report_id: 1, total_amount: 42.5, currency: "USD" },
      ],
    });

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Loading reports/i)).toBeInTheDocument();
    await screen.findByText("Conference Report");
    expect(screen.getByText("Invoices uploaded")).toBeInTheDocument();
  });

  it("renders the upload form", async () => {
    getReport.mockResolvedValue({
      report: { id: 1, title: "Field Visit" },
    });

    render(
      <MemoryRouter
        initialEntries={["/reports/1/upload"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/reports/:reportId/upload" element={<UploadInvoicePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByText("Field Visit");
    expect(screen.getByText(/Accepted file types/i)).toBeInTheDocument();
  });

  it("shows loading state before invoice review fields arrive", async () => {
    let resolveInvoice;
    getInvoice.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveInvoice = resolve;
        }),
    );
    getCategories.mockResolvedValue({ categories: [] });

    render(
      <MemoryRouter
        initialEntries={["/reports/1/invoices/2/review"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route
            path="/reports/:reportId/invoices/:invoiceId/review"
            element={<ReviewInvoicePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Loading extracted invoice data/i)).toBeInTheDocument();

    resolveInvoice({
      invoice: {
        id: 2,
        file_name: "receipt.png",
        file_url: "/uploads/receipt.png",
        extraction_status: "success",
        ocr_confidence: 0.88,
        supplier_name: "Cafe Aroma",
        invoice_number: "INV-22",
        invoice_date: "2026-05-22",
        subtotal_amount: 10,
        tax_amount: 1.2,
        total_amount: 11.2,
        currency: "USD",
        category_id: 1,
      },
    });

    await waitFor(() =>
      expect(screen.getByText(/Extracted invoice data/i)).toBeInTheDocument(),
    );
  });

  it("renders invoice review fields", async () => {
    getInvoice.mockResolvedValue({
      invoice: {
        id: 2,
        file_name: "receipt.png",
        file_url: "/uploads/receipt.png",
        extraction_status: "success",
        ocr_confidence: 0.88,
        supplier_name: "Cafe Aroma",
        invoice_number: "INV-22",
        invoice_date: "2026-05-22",
        subtotal_amount: 10,
        tax_amount: 1.2,
        total_amount: 11.2,
        currency: "USD",
        category_id: 1,
      },
    });
    getCategories.mockResolvedValue({
      categories: [{ id: 1, name: "Meals" }],
    });

    render(
      <MemoryRouter
        initialEntries={["/reports/1/invoices/2/review"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route
            path="/reports/:reportId/invoices/:invoiceId/review"
            element={<ReviewInvoicePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByDisplayValue("Cafe Aroma")).toBeInTheDocument();
    expect(screen.getByDisplayValue("INV-22")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Save invoice/i })).toBeInTheDocument();
  });
});
