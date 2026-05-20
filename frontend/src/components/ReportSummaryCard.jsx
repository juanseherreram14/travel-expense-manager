function ReportSummaryCard({ title, value, helper }) {
  return (
    <div className="app-card p-4">
      <p className="text-[13px] font-medium text-text-secondary">{title}</p>
      <p className="mt-2 text-[24px] font-semibold text-text-primary">{value}</p>
      {helper ? <p className="mt-1 text-[12px] text-text-muted">{helper}</p> : null}
    </div>
  );
}

export default ReportSummaryCard;
