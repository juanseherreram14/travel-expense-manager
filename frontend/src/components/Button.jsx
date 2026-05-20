export function buttonClassName({
  variant = "primary",
  size = "md",
  fullWidth = false,
} = {}) {
  const base =
    "inline-flex items-center justify-center rounded-lg border text-[14px] font-medium transition focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60";
  const variants = {
    primary: "border-primary bg-primary text-white hover:bg-primary-hover",
    secondary: "border-border bg-surface text-text-primary hover:bg-slate-50",
    danger: "border-error/25 bg-surface text-error hover:bg-red-50",
    ghost: "border-transparent bg-transparent text-text-secondary hover:bg-slate-100",
  };
  const sizes = {
    sm: "h-9 px-3.5",
    md: "h-10 px-4",
  };

  return [
    base,
    variants[variant] || variants.secondary,
    sizes[size] || sizes.md,
    fullWidth ? "w-full" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function Button({
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`${buttonClassName({ variant, size, fullWidth })} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
