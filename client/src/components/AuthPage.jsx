import { useState } from 'react';
import { API } from '../api';

export default function AuthPage({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // Зупиняємо стандартне перезавантаження сторінки формою
    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin ? `${API.AUTH}/login` : `${API.AUTH}/register`;
      const bodyData = isLogin ? { login, password } : { name, login, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Помилка авторизації');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', background: '#fff' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        {isLogin ? 'Вхід у Студію 23' : 'Реєстрація майстра'}
      </h2>

      {error && (
        <div style={{ background: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {!isLogin && (
          <input
            type="text"
            placeholder="Ваше ім'я"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
          />
        )}

        <input
          type="text"
          placeholder="Логін або телефон"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
          style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
        />

        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ padding: '14px', borderRadius: '10px', border: 'none', background: '#ec4899', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {loading ? 'Зачекайте...' : isLogin ? 'Увійти' : 'Створити акаунт'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '14px', color: '#666' }}>
        {isLogin ? 'Ще немає акаунта?' : 'Вже маєте акаунт?'}{' '}
        <button
          type="button"
          onClick={() => { setIsLogin(!isLogin); setError(''); }}
          style={{ background: 'none', border: 'none', color: '#ec4899', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}
        >
          {isLogin ? 'Зареєструватися' : 'Увійти'}
        </button>
      </p>
    </div>
  );
}
