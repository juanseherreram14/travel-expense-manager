function Select({
  label,
  name,
  value,
  onChange,
  options = [],
  helperText,
  error,
  required = false,
  placeholder = "Select an option",
}) {
  const inputId = `select-${name}`;

  return (
    <label htmlFor={inputId} className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-text-primary">
        {label}
        {required ? <span className="ml-1 text-error">*</span> : null}
      </span>
      <select
        id={inputId}
        name={name}
        value={value}
        onChange={onChange}
        className={`form-control ${error ? "border-error bg-red-50" : ""}`.trim()}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {helperText ? <span className="mt-1.5 block text-[12px] text-text-muted">{helperText}</span> : null}
      {error ? <span className="mt-1.5 block text-[12px] text-error">{error}</span> : null}
    </label>
  );
}

export default Select;
