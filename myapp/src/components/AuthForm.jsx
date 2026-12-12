import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Redirect, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAuthErrorMessage } from '../lib/authErrors';
import { auth } from '../lib/firebase';
import Barbell from './Barbell';
import FormField from './FormField';
import Loader from './Loader';
import Notice from './Notice';

// Shared by the login and register pages. onSubmit and onResetPassword return promises.
export default function AuthForm({ title, submitLabel, passwordAutoComplete, onSubmit, onResetPassword, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (loading) return <Loader />;
  // Runs after a successful sign-in too, and returns people to the page they asked for.
  if (user) return <Redirect to={location.state?.from ?? '/'} />;

  const run = async (action, successMessage = '') => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await action();
      setMessage(successMessage);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    }
    setBusy(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    run(() => onSubmit(email, password));
  };

  const handleReset = () => {
    if (!email) {
      setMessage('');
      setError('Please enter your email first.');
      return;
    }
    run(() => onResetPassword(email), 'Check your inbox for a password reset link.');
  };

  return (
    <div className="auth">
      <div className="auth__side">
        <p className="display">Load the bar.<br />Fill the plate.</p>
        <Barbell />
      </div>
      <div className="auth__card">
        <h1>{title}</h1>
        <form onSubmit={handleSubmit}>
          <FormField
            label="Email address"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <FormField
            label="Password"
            type="password"
            autoComplete={passwordAutoComplete}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {onResetPassword && (
            <button type="button" className="link-button" onClick={handleReset} disabled={busy}>
              Forgot password?
            </button>
          )}
          {message && <Notice>{message}</Notice>}
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" className="btn btn--red btn--block" disabled={busy}>{submitLabel}</button>
        </form>
        <button
          type="button"
          className="btn btn--outline btn--block"
          disabled={busy}
          onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))}
        >
          Continue with Google
        </button>
        <p className="auth__switch">{children}</p>
      </div>
    </div>
  );
}
