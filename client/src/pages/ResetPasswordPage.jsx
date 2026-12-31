import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../lib/api';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
        <p className="text-sm text-red-800">Reset token is missing from the URL.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="text-left">
        <h1 className="font-heading text-2xl font-bold text-[#0F2440]">Choose a new password</h1>

        {error && (
          <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
            {error}
          </div>
        )}

        {done ? (
          <div className="mt-6 border border-[#D5DCE6] bg-[#FAFBFD] p-4 text-sm text-[#0F2440]">
            <p>Your password has been updated.</p>
            <Link
              to="/login"
              className="mt-4 inline-block bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
            >
              Sign in now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="new-pass">
                New password (min 8 characters)
              </label>
              <input
                id="new-pass"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="confirm-pass">
                Confirm password
              </label>
              <input
                id="confirm-pass"
                type="password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#0F2440] hover:bg-[#D97706] disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
