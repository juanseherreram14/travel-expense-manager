import { useLocation } from "react-router-dom";

import Button from "./Button";

const PAGE_TITLES = [
  { match: /^\/dashboard/, title: "Dashboard", subtitle: "Monitor report status and recent invoice activity." },
  { match: /^\/reports\/new/, title: "New Expense Report", subtitle: "Create a travel expense report and save the trip details." },
  { match: /^\/reports\/\d+\/edit/, title: "Edit Expense Report", subtitle: "Update the report details before submission." },
  { match: /^\/reports\/\d+\/upload/, title: "Upload Invoice", subtitle: "Attach an invoice or receipt to the selected report." },
  { match: /^\/reports\/\d+\/invoices\/\d+\/review/, title: "Review Invoice", subtitle: "Validate extracted fields before saving the invoice." },
  { match: /^\/reports\/\d+$/, title: "Report Details", subtitle: "Review report totals, attached invoices, and status." },
  { match: /^\/reports$/, title: "Reports", subtitle: "Browse all reports created for this account." },
  { match: /^\/invoices/, title: "Invoices", subtitle: "Search invoice history across expense reports." },
  { match: /^\/settings/, title: "Settings", subtitle: "Review session and application settings." },
];

function resolvePageCopy(pathname) {
  return PAGE_TITLES.find((item) => item.match.test(pathname)) || PAGE_TITLES[0];
}

function Header({ user, onLogout, onToggleSidebar }) {
  const location = useLocation();
  const pageCopy = resolvePageCopy(location.pathname);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface">
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={onToggleSidebar}>
            Menu
          </Button>
          <div>
            <h2 className="text-[18px] font-semibold text-text-primary">{pageCopy.title}</h2>
            <p className="mt-0.5 text-[13px] text-text-secondary">{pageCopy.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-[13px] font-medium text-text-primary">{user?.name}</p>
            <p className="text-[12px] text-text-muted">{user?.email}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onLogout}>
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Header;
