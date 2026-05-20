const STATUS_STYLES = {
  Draft: "border-slate-200 bg-slate-100 text-slate-700",
  Submitted: "border-amber-200 bg-amber-100 text-amber-800",
  Approved: "border-green-200 bg-green-100 text-green-800",
  Complete: "border-green-200 bg-green-100 text-green-800",
  Rejected: "border-red-200 bg-red-100 text-red-800",
  "Needs review": "border-amber-200 bg-amber-100 text-amber-800",
  Validated: "border-green-200 bg-green-100 text-green-800",
  "Missing required field": "border-red-200 bg-red-100 text-red-800",
};

function StatusBadge({ status }) {
  const label = status || "Unknown";
  const style = STATUS_STYLES[label] || "border-slate-200 bg-slate-100 text-slate-700";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[12px] font-medium ${style}`.trim()}
    >
      {label}
    </span>
  );
}

export default StatusBadge;
