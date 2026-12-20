import React, { useMemo, useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  name: (v) => {
    const t = v.trim();
    if (!t) return 'Введите имя';
    if (t.length < 2) return 'Имя должно быть не короче 2 символов';
    if (t.length > 50) return 'Имя слишком длинное';
    return '';
  },
  email: (v) => {
    const t = v.trim();
    if (!t) return 'Введите email';
    if (!EMAIL_RE.test(t)) return 'Некорректный email';
    return '';
  },
  phone: (v) => {
    const t = v.trim();
    if (!t) return 'Введите телефон';
    const digits = t.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) return 'Некорректный номер телефона';
    return '';
  },
  password: (v) => {
    if (!v) return 'Введите пароль';
    if (v.length < 6) return 'Пароль должен быть не короче 6 символов';
    return '';
  },
  confirmPassword: (v, pwd) => {
    if (!v) return 'Повторите пароль';
    if (v !== pwd) return 'Пароли не совпадают';
    return '';
  },
};

// ✅ Field — на уровне модуля. Ссылка на функцию стабильна между рендерами,
//    React не размонтирует инпут, фокус не теряется.
function Field({ type, placeholder, value, onChange, onBlur, error }) {
  return (
    <div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        className="auth-input"
        style={error ? { borderColor: '#f87171' } : undefined}
      />
      {error && (
        <div style={{ color: '#f87171', fontSize: 12, marginTop: 4 }}>{error}</div>
      )}
    </div>
  );
}

export function AuthForm({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const errors = useMemo(() => {
    const e = {
      name: validators.name(name),
      password: validators.password(password),
    };
    if (isRegister) {
      e.email = validators.email(email);
      e.phone = validators.phone(phone);
      e.confirmPassword = validators.confirmPassword(confirmPassword, password);
    }
    return e;
  }, [isRegister, name, email, phone, password, confirmPassword]);

  const isValid = !Object.values(errors).some(Boolean);

  const touch = (field) =>
    setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  const fieldError = (field) => (touched[field] ? errors[field] : '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
    });

    if (!isValid) return;

    const url = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister
      ? { name: name.trim(), email: email.trim(), phone: phone.trim(), password }
      : { name: name.trim(), password };

    setSubmitting(true);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        localStorage.setItem('username', name.trim());
        onLoginSuccess();
        return;
      }

      const data = await response.json().catch(() => ({}));
      setError(data.error || `Ошибка ${response.status}`);
    } catch {
      setError('Сетевая ошибка. Сервер недоступен.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsRegister((v) => !v);
    setError('');
    setTouched({});
  };

  return (
    <div style={{ width: 320, padding: 30, background: '#161922', borderRadius: 12, border: '1px solid #2a2f3e' }}>
      <h2 style={{ marginTop: 0, textAlign: 'center', color: '#e6e9ef' }}>
        {isRegister ? 'Регистрация' : 'Вход'}
      </h2>

      {error && <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }} noValidate>
        <Field
          type="text"
          placeholder="Имя"
          value={name}
          onChange={setName}
          onBlur={() => touch('name')}
          error={fieldError('name')}
        />

        {isRegister && (
          <>
            <Field
              type="email"
              placeholder="Email"
              value={email}
              onChange={setEmail}
              onBlur={() => touch('email')}
              error={fieldError('email')}
            />
            <Field
              type="tel"
              placeholder="Телефон"
              value={phone}
              onChange={setPhone}
              onBlur={() => touch('phone')}
              error={fieldError('phone')}
            />
          </>
        )}

        <Field
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={setPassword}
          onBlur={() => touch('password')}
          error={fieldError('password')}
        />

        {isRegister && (
          <Field
            type="password"
            placeholder="Повторите пароль"
            value={confirmPassword}
            onChange={setConfirmPassword}
            onBlur={() => touch('confirmPassword')}
            error={fieldError('confirmPassword')}
          />
        )}

        <button type="submit" className="auth-btn-primary" disabled={submitting}>
          {submitting ? 'Отправка…' : isRegister ? 'Зарегистрироваться' : 'Войти'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#8b93a7' }}>
        {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
        <button
          type="button"
          onClick={toggleMode}
          style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', textDecoration: 'underline', marginLeft: 4 }}
        >
          {isRegister ? 'Войти' : 'Создать'}
        </button>
      </div>
    </div>
  );
}

export default AuthForm;