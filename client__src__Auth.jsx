import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        const { token } = await api('/auth/login', 'POST', { email, password });
        localStorage.setItem('token', token);
        onLogin();
      } else {
        await api('/auth/register', 'POST', { email, password });
        setIsLogin(true);
        setError('Registered. Please login.');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="container mt-5" style={{ maxWidth: 400 }} onSubmit={handleSubmit}>
      <h3>{isLogin ? 'Login' : 'Register'}</h3>
      {error && <div className="alert alert-info">{error}</div>}
      <input className="form-control mb-2" type="email" placeholder="Email"
        value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="form-control mb-2" type="password" placeholder="Password"
        value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="btn btn-primary w-100">{isLogin ? 'Login' : 'Register'}</button>
      <button type="button" className="btn btn-link w-100" onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? 'Create an account' : 'Back to login'}
      </button>
    </form>
  );
}
