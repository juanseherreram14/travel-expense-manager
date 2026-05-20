function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="app-card flex items-center justify-center gap-3 p-5 text-text-primary">
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
      <span className="text-[14px] font-medium">{label}</span>
    </div>
  );
}

export default LoadingSpinner;
