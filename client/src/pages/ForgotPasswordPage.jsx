import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="text-left">
        <h1 className="font-heading text-2xl font-bold text-[#0F2440]">Reset your password</h1>
        <p className="mt-1 text-sm text-[#42546E]">
          Enter the email you signed up with and we&apos;ll send a reset link.
        </p>

        {error && (
          <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
            {error}
          </div>
        )}

        {result ? (
          <div className="mt-6 border border-[#D5DCE6] bg-[#FAFBFD] p-4 text-sm text-[#0F2440]">
            <p>{result.message}</p>
            {result.devPreviewLink && (
              <div className="mt-3 border-l-4 border-[#F59E0B] bg-[#FEF3C7]/50 p-3">
                <p className="font-semibold">Local dev reset link:</p>
                <a href={result.devPreviewLink} className="mt-1 block break-all underline">
                  {result.devPreviewLink}
                </a>
              </div>
            )}
            <Link
              to="/login"
              className="mt-4 inline-block font-semibold text-[#0F2440] underline underline-offset-2"
            >
              Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="fp-email">
                Email
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#0F2440] hover:bg-[#D97706] disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
