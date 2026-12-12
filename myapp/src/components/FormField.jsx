import { useId } from 'react';

// Renders a select when options are given, a text area when multiline, otherwise an input.
export default function FormField({ label, options, hint, multiline, ...controlProps }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select id={id} aria-describedby={hintId} {...controlProps}>
          {options.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}
        </select>
      ) : multiline ? (
        <textarea id={id} aria-describedby={hintId} rows={4} {...controlProps} />
      ) : (
        <input id={id} aria-describedby={hintId} {...controlProps} />
      )}
      {hint && <p id={hintId} className="field__hint">{hint}</p>}
    </div>
  );
}
