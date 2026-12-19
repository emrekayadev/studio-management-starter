// Alan tanımlarından form üretir; neyin kaydedileceğini sayfanın verdiği onSave belirler.
import { useState } from 'react';
import { ApiError } from '../api.js';
import { ErrorMessage } from './Feedback.jsx';

// Tarayıcının bulduğu hatayı alanın altında gösterilecek Türkçe nedene çevirir.
function reasonFor(input) {
  const { validity } = input;
  if (validity.valueMissing) return 'Bu alan zorunludur.';
  if (validity.badInput) return 'Geçerli bir değer girin.';
  if (validity.rangeUnderflow) return `En az ${input.min} olmalıdır.`;
  if (validity.rangeOverflow) return `En fazla ${input.max} olabilir.`;
  if (validity.stepMismatch) return input.step === '1' ? 'Tam sayı girin.' : 'En fazla iki ondalık basamak kullanın.';
  if (validity.patternMismatch) return input.title;
  if (input.type === 'password' && input.minLength > 0 && input.value.length < input.minLength) return `En az ${input.minLength} karakter olmalıdır.`;
  if (input.type === 'text') {
    const length = input.value.trim().length;
    if (length === 0) return 'Yalnızca boşluk girilemez.';
    if (length < input.minLength) return `En az ${input.minLength} karakter olmalıdır.`;
  }
  return validity.valid ? null : 'Geçerli bir değer girin.';
}

function Field({ field, value, error, onChange }) {
  const { name, label, type = 'text', options = [], help, emptyLabel = 'Seçiniz', ...rest } = field;
  if (type === 'checks') {
    return (
      <fieldset className="checks">
        <legend>{label}</legend>
        {options.map((option) => (
          <label key={option.id} className="check-label">
            <input type="checkbox" checked={value.includes(option.id)} onChange={(event) => onChange(event.target.checked
              ? [...value, option.id]
              : value.filter((id) => id !== option.id))} />
            {option.name}
          </label>
        ))}
        {help && <small>{help}</small>}
      </fieldset>
    );
  }
  if (type === 'checkbox') {
    return (
      <label className="check-label">
        <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
        {label}
      </label>
    );
  }
  const common = {
    name, value, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${name}-error` : undefined,
    onChange: (event) => onChange(event.target.value), ...rest,
  };
  return (
    <label className="field">
      <span>{label}</span>
      {type === 'select' ? (
        <select {...common}>
          <option value="">{emptyLabel}</option>
          {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
        </select>
      ) : <input type={type} {...common} />}
      {error ? <small id={`${name}-error`} className="field-error">{error}</small> : help && <small>{help}</small>}
    </label>
  );
}

export default function EditForm({ initial, fields, onSave, label = 'Değişiklikleri kaydet', busyLabel = 'Kaydediliyor…', onCancel }) {
  const [values, setValues] = useState(initial);
  const [invalid, setInvalid] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function change(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setInvalid((current) => ({ ...current, [name]: null }));
    setError(null);
  }

  async function submit(event) {
    event.preventDefault();
    // Önce arayüzde denetlenir; geçersiz form API'ye hiç gönderilmez. API aynı kuralları ayrıca uygular.
    const problems = {};
    for (const input of event.currentTarget.elements) {
      const reason = input.name ? reasonFor(input) : null;
      if (reason) problems[input.name] = reason;
    }
    setInvalid(problems);
    const [firstProblem] = Object.keys(problems);
    if (firstProblem) {
      setError(new ApiError('İşaretli alanları düzeltip tekrar deneyin.', 400));
      event.currentTarget.elements[firstProblem].focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave(values);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="edit-form" onSubmit={submit} noValidate>
      <fieldset disabled={busy}>
        <div className="form-grid">
          {fields.map((field) => (
            <Field key={field.name} field={field} value={values[field.name]} error={invalid[field.name]}
              onChange={(value) => change(field.name, value)} />
          ))}
        </div>
        <ErrorMessage error={error} />
        <div className="form-actions">
          <button className="button primary" type="submit">{busy ? busyLabel : label}</button>
          {onCancel && <button className="button secondary" type="button" onClick={onCancel}>Vazgeç</button>}
        </div>
      </fieldset>
    </form>
  );
}

export const nameField = (label = 'Üye adı') => ({ name: 'name', label, required: true, minLength: 2, maxLength: 100, autoComplete: 'off' });
export const usernameField = { name: 'username', label: 'Kullanıcı adı', required: true, maxLength: 30, pattern: '[a-zA-Z0-9._\\-]{3,30}', title: '3-30 karakter; Türkçe harf ve boşluk olmadan yazın.', autoComplete: 'off', autoCapitalize: 'none', help: 'Örnek: ayse.demir' };
export const passwordField = (name, label, autoComplete) => ({ name, label, type: 'password', required: true, minLength: 8, maxLength: 100, autoComplete, help: 'En az 8 karakter' });
export const amountField = (name, label) => ({ name, label, type: 'number', min: 0, max: 1000000, step: '0.01', required: true, inputMode: 'decimal', help: 'Türk lirası · En fazla iki ondalık basamak' });
