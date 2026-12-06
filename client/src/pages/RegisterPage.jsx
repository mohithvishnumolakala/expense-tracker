import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="form-panel" onSubmit={handleSubmit} noValidate data-testid="register-form">
        <h1 data-testid="register-heading">Create account</h1>
        <label>
          Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} data-testid="register-name" />
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid="register-email" />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="register-password" />
        </label>
        <ErrorMessage error={error} testId="register-error" />
        <button type="submit" className="btn" disabled={submitting} data-testid="register-submit">Create account</button>
        <p>
          <Link to="/login" data-testid="link-to-login">Already have an account? Log in</Link>
        </p>
      </form>
    </div>
  );
}
