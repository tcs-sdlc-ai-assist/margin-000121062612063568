import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, FormField, Card } from '../components/ui/index.js';
import { useAuthStore } from '../stores/authStore';

export function LoginPage() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      navigate('/library', { replace: true });
    }
  }, [token, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/library', { replace: true });
    } catch (err) {
      setError(
        err?.message || 'Invalid email or password. Please try again.'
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
            Margin
          </h1>
          <p className="text-[var(--foreground-muted)] text-sm">
            Welcome back to your reading life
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
            onChange={(e) => setEmail(e.target.value)}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <p
              className="text-[var(--error)] text-sm text-center"
              role="alert"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="w-full mt-1"
          >
            Sign in
          </Button>
        </form>

        <p className="text-[var(--foreground-muted)] text-sm text-center mt-6">
          Try{' '}
          <span className="font-medium text-[var(--foreground)]">
            demo@margin.app
          </span>{' '}
          /{' '}
          <span className="font-medium text-[var(--foreground)]">
            margin123
          </span>
        </p>

        <p className="text-sm text-center mt-4 text-[var(--foreground-muted)]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="text-lamp-500 hover:text-lamp-400 font-medium transition-colors duration-150"
          >
            Sign up
          </Link>
        </p>
      </Card>
    </div>
  );
}
