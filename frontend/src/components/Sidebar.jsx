import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/reports/new", label: "New Expense Report" },
  { to: "/reports", label: "Reports" },
  { to: "/invoices", label: "Invoices" },
  { to: "/settings", label: "Settings" },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-900/30 lg:hidden ${open ? "block" : "hidden"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-border bg-surface transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`.trim()}
      >
        <div className="border-b border-border px-5 py-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-muted">
            Travel Expense
          </p>
          <h1 className="mt-1 text-[18px] font-semibold text-text-primary">
            Finance Workspace
          </h1>
        </div>
        <nav className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center rounded-lg border-l-2 px-3 py-2.5 text-[14px] font-medium ${
                      isActive
                        ? "border-primary bg-info-bg text-primary"
                        : "border-transparent text-text-secondary hover:bg-slate-50 hover:text-text-primary"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
