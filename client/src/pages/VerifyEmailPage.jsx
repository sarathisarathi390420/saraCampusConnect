import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { refreshUser } = useAuth();

  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('Checking your verification link...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing from the link.');
      return;
    }

    apiRequest('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        setStatus('success');
        setMessage(res.message);
        await refreshUser();
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Could not verify email.');
      });
  }, [token]);

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="border border-[#D5DCE6] bg-[#FAFBFD] p-6 text-left">
        <h1 className="font-heading text-2xl font-bold text-[#0F2440]">
          {status === 'success' ? 'Email verified' : status === 'error' ? 'Link problem' : 'Verifying'}
        </h1>
        <p className="mt-2 text-sm text-[#0F2440]">{message}</p>

        <div className="mt-6 flex gap-3">
          <Link
            to="/"
            className="bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
          >
            Go to Notice Board
          </Link>
          <Link
            to="/login"
            className="border border-[#D5DCE6] bg-white px-4 py-2 text-sm font-semibold text-[#0F2440]"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
