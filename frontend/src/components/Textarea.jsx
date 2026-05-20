function Textarea({
  label,
  name,
  value,
  onChange,
  helperText,
  error,
  rows = 4,
  required = false,
  placeholder,
}) {
  const inputId = `textarea-${name}`;

  return (
    <label htmlFor={inputId} className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-text-primary">
        {label}
        {required ? <span className="ml-1 text-error">*</span> : null}
      </span>
      <textarea
        id={inputId}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className={`form-textarea ${error ? "border-error bg-red-50" : ""}`.trim()}
      />
      {helperText ? <span className="mt-1.5 block text-[12px] text-text-muted">{helperText}</span> : null}
      {error ? <span className="mt-1.5 block text-[12px] text-error">{error}</span> : null}
    </label>
  );
}

export default Textarea;
