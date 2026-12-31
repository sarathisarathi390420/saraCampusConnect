import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Approved Student (Riya)', email: 'riya@miet.edu.in' },
  { label: 'Pending Student (Karthik)', email: 'karthik@miet.edu.in' },
  { label: 'College Admin (MIET)', email: 'dean@miet.edu.in' },
  { label: 'Pending Company (Kestrel Works)', email: 'meera@kestrelworks.io' },
  { label: 'Platform Admin', email: 'admin@campusconnect.in' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(email, password);
      if (res.user.role === 'college_admin') navigate('/college-admin');
      else if (res.user.role === 'platform_admin') navigate('/platform-admin');
      else navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail) {
    setEmail(demoEmail);
    setPassword('Campus@123');
    setError('');
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="text-left">
        <h1 className="font-heading text-2xl font-bold text-[#0F2440]">Sign in to CampusConnect</h1>
        <p className="mt-1 text-sm text-[#42546E]">
          New here?{' '}
          <Link to="/register" className="font-semibold text-[#0F2440] underline underline-offset-2">
            Create an account
          </Link>
        </p>

        {error && (
          <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu.in"
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="password">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#42546E] hover:text-[#0F2440] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#0F2440] hover:bg-[#D97706] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Demo quick-fill helper */}
        <div className="mt-8 border border-[#D5DCE6] bg-[#FAFBFD] p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#42546E]">
            Test accounts (password: Campus@123)
          </p>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc.email)}
                className="flex items-center justify-between border border-[#D5DCE6] bg-white px-2.5 py-1.5 text-left text-xs hover:bg-[#FAFBFD]"
              >
                <span className="font-semibold text-[#0F2440]">{acc.label}</span>
                <span className="text-[#42546E]">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
