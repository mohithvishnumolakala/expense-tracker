import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="form-panel" onSubmit={handleSubmit} noValidate data-testid="login-form">
        <h1 data-testid="login-heading">Log in</h1>
        <p className="hint">Demo: demo@example.com / Demo@123</p>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid="login-email" />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="login-password" />
        </label>
        <ErrorMessage error={error} testId="login-error" />
        <button type="submit" className="btn" disabled={submitting} data-testid="login-submit">Log in</button>
        <p>
          <Link to="/register" data-testid="link-to-register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
