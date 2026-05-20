import { Navigate, Route, Routes } from "react-router-dom";

import AppShell from "./components/AppShell";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateReportPage from "./pages/CreateReportPage";
import DashboardPage from "./pages/DashboardPage";
import InvoiceHistoryPage from "./pages/InvoiceHistoryPage";
import LoginPage from "./pages/LoginPage";
import ReportDetailsPage from "./pages/ReportDetailsPage";
import ReportsPage from "./pages/ReportsPage";
import ReviewInvoicePage from "./pages/ReviewInvoicePage";
import SettingsPage from "./pages/SettingsPage";
import UploadInvoicePage from "./pages/UploadInvoicePage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/reports/new" element={<CreateReportPage />} />
        <Route path="/reports/:reportId/edit" element={<CreateReportPage />} />
        <Route path="/reports/:reportId" element={<ReportDetailsPage />} />
        <Route path="/reports/:reportId/upload" element={<UploadInvoicePage />} />
        <Route
          path="/reports/:reportId/invoices/:invoiceId/review"
          element={<ReviewInvoicePage />}
        />
        <Route path="/invoice-history" element={<Navigate to="/invoices" replace />} />
        <Route path="/invoices" element={<InvoiceHistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
