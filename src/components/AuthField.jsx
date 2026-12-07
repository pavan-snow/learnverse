import { useState } from 'react';
import { Icon } from './Icons';

export function AuthField({
  id,
  label,
  type = 'text',
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  icon,
  error,
  showPasswordToggle = false,
}) {
  const [visible, setVisible] = useState(false);
  const resolvedType =
    showPasswordToggle && type === 'password'
      ? visible
        ? 'text'
        : 'password'
      : type;

  const errorId = `${id}-error`;

  return (
    <div className={`lv-field ${error ? 'has-error' : ''}`}>
      <label className="lv-field-label" htmlFor={id}>
        {label}
      </label>

      <div className="lv-input-wrap">
        {icon && (
          <span className="lv-input-icon">
            <Icon name={icon} size={17} />
          </span>
        )}

        <input
          id={id}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`lv-input ${icon ? 'has-leading' : ''} ${showPasswordToggle ? 'has-trailing' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />

        {showPasswordToggle && (
          <button
            type="button"
            className="lv-eye-btn"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            <Icon name={visible ? 'eye-off' : 'eye'} size={17} />
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="lv-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
