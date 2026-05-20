function Card({
  title,
  description,
  actions,
  className = "",
  children,
  padding = "default",
}) {
  const paddingClass = padding === "compact" ? "p-4" : "p-5";

  return (
    <section className={`app-card ${paddingClass} ${className}`.trim()}>
      {title || description || actions ? (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title ? <h2 className="text-[16px] font-semibold text-text-primary">{title}</h2> : null}
            {description ? <p className="mt-1 text-[13px] text-text-secondary">{description}</p> : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export default Card;
