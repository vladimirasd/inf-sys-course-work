import React, { useState } from 'react';

export function AuthForm({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    const url = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister
      ? { name: name.trim(), email: email.trim(), phone: phone.trim(), password }
      : { name: name.trim(), password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

    if (response.ok) {
      // ⚡ Сохраняем имя пользователя для WebSocket
      localStorage.setItem('username', name.trim()); 
      onLoginSuccess(); 
      return;
    }

      const data = await response.json().catch(() => ({}));
      setError(data.error || `Ошибка ${response.status}`);
    } catch {
      setError('Сетевая ошибка. Сервер недоступен.');
    }
  };

  return (
    <div style={{ width: 320, padding: 30, background: '#161922', borderRadius: 12, border: '1px solid #2a2f3e' }}>
      <h2 style={{ marginTop: 0, textAlign: 'center', color: '#e6e9ef' }}>
        {isRegister ? 'Регистрация' : 'Вход'}
      </h2>

      {error && <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
        <input
          type="text"
          placeholder="Имя"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="auth-input"
        />

        {isRegister && (
          <>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" />
            <input type="tel" placeholder="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} className="auth-input" />
          </>
        )}

        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="auth-input"
        />

        {isRegister && (
          <input
            type="password"
            placeholder="Повторите пароль"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="auth-input"
          />
        )}

        <button type="submit" className="auth-btn-primary">
          {isRegister ? 'Зарегистрироваться' : 'Войти'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#8b93a7' }}>
        {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
        <button 
          type="button" 
          onClick={() => { setIsRegister(!isRegister); setError(''); }} 
          style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', textDecoration: 'underline', marginLeft: 4 }}
        >
          {isRegister ? 'Войти' : 'Создать'}
        </button>
      </div>
    </div>
  );
}

export default AuthForm;