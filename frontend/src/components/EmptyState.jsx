function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[10px] border border-dashed border-border bg-surface px-6 py-10 text-center">
      <h3 className="text-[16px] font-semibold text-text-primary">{title}</h3>
      <p className="mt-2 text-[14px] text-text-secondary">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
