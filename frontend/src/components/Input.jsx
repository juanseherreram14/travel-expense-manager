function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  helperText,
  error,
  required = false,
  placeholder,
  disabled = false,
  readOnly = false,
  className = "",
}) {
  const inputId = `input-${name}`;

  return (
    <label htmlFor={inputId} className="block">
      {label ? (
        <span className="mb-1.5 block text-[13px] font-medium text-text-primary">
          {label}
          {required ? <span className="ml-1 text-error">*</span> : null}
        </span>
      ) : null}
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        className={`form-control ${error ? "border-error bg-red-50" : ""} ${className}`.trim()}
      />
      {helperText ? <span className="mt-1.5 block text-[12px] text-text-muted">{helperText}</span> : null}
      {error ? <span className="mt-1.5 block text-[12px] text-error">{error}</span> : null}
    </label>
  );
}

export default Input;
