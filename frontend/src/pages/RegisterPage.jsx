import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, FormField, Card } from '../components/ui/index.js';
import { useAuthStore } from '../stores/authStore';

export function RegisterPage() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const register = useAuthStore((s) => s.register);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      navigate('/library', { replace: true });
    }
  }, [token, navigate]);

  function validate() {
    const next = {};

    if (!email.trim()) {
      next.email = 'Email is required.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGeneralError('');

    const fieldErrors = validate();
    setErrors(fieldErrors);

    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      await register(email.trim(), password);
      navigate('/login', {
        replace: true,
        state: { message: 'Account created successfully. Please sign in.' },
      });
    } catch (err) {
      setGeneralError(
        err?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-start justify-center px-4 pt-20 pb-12 bg-[var(--background)]">
      <Card className="w-full max-w-md mx-auto">
        <div className="flex flex-col items-center gap-2 mb-8">
          <h1 className="text-3xl font-display font-semibold text-[var(--foreground)] tracking-tight">
            Create your account
          </h1>
          <p className="text-[var(--foreground-muted)] text-sm">
            Start your reading journey with Margin
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FormField
            label="Email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            error={errors.email}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            error={errors.password}
          />

          <FormField
            label="Confirm password"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            error={errors.confirmPassword}
          />

          {generalError && (
            <p
              className="text-[var(--error)] text-sm text-center"
              role="alert"
            >
              {generalError}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="w-full mt-1"
          >
            Create account
          </Button>
        </form>

        <p className="text-sm text-center mt-6 text-[var(--foreground-muted)]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-lamp-500 hover:text-lamp-400 font-medium transition-colors duration-150"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
