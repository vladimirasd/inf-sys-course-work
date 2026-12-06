import React, { useState } from 'react';

export function AuthForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const action = e.nativeEvent.submitter?.value || 'login';
    const isRegister = action === 'register';
    const url = isRegister ? '/api/auth/register' : '/api/auth/login';

    if (isRegister && password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    const payload = isRegister
      ? {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }
      : {
          name: name.trim(),
          password,
        };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        window.location.href = '/main.html';
        return;
      }

      const data = await response.json().catch(() => ({}));
      setError(data.error || `Ошибка ${response.status}`);
    } catch {
      setError('Сетевая ошибка. Сервер недоступен.');
    }
  };

  return (
    <div style={{ maxWidth: 250, margin: '40px auto' }}>
      <h1>Вход</h1>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
        <input
          type="text"
          placeholder="Имя"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="tel"
          placeholder="Телефон"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Повторите пароль"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <button type="submit" value="login">Войти</button>
        <button type="submit" value="register">Регистрация</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default AuthForm;