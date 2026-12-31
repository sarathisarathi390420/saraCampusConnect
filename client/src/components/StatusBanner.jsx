import { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export default function StatusBanner() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [sentInfo, setSentInfo] = useState(null);

  if (!user) return null;

  async function handleResend() {
    setSending(true);
    try {
      const res = await apiRequest('/auth/resend-verification', { method: 'POST' });
      setSentInfo(res);
    } catch (err) {
      setSentInfo({ message: err.message });
    } finally {
      setSending(false);
    }
  }

  const banners = [];

  if (!user.isEmailVerified) {
    banners.push(
      <div
        key="email"
        className="border-l-4 border-[#F59E0B] bg-[#FEF3C7]/45 px-4 py-3 text-sm text-[#0F2440]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2440]" />
            <span>
              Your email <strong>{user.email}</strong> isn&apos;t verified yet. Check your inbox
              for the link.
            </span>
          </div>
          <button
            type="button"
            disabled={sending}
            onClick={handleResend}
            className="border border-[#0F2440] bg-white px-3 py-1 text-xs font-semibold text-[#0F2440] hover:bg-[#FAFBFD] disabled:opacity-50"
          >
            {sending ? 'Sending...' : 'Resend link'}
          </button>
        </div>
        {sentInfo && (
          <p className="mt-2 text-xs text-[#0F2440]">
            {sentInfo.message}{' '}
            {sentInfo.devPreviewLink && (
              <a
                href={sentInfo.devPreviewLink}
                className="font-semibold underline underline-offset-2"
              >
                Open dev verification link
              </a>
            )}
          </p>
        )}
      </div>
    );
  }

  if (user.role === 'student' && user.collegeApprovalStatus === 'pending') {
    banners.push(
      <div
        key="student-pending"
        className="border-l-4 border-[#0F2440] bg-[#FAFBFD] px-4 py-3 text-sm text-[#0F2440]"
      >
        <div className="flex items-start gap-2">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2440]" />
          <span>
            Waiting for <strong>{user.college?.name || 'your college admin'}</strong> to confirm
            your student account ({user.department}, {user.year}).
          </span>
        </div>
      </div>
    );
  }

  if (user.role === 'student' && user.collegeApprovalStatus === 'rejected') {
    banners.push(
      <div
        key="student-rejected"
        className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-950"
      >
        Your college admin did not approve this account.
        {user.collegeApprovalNote ? ` Note: ${user.collegeApprovalNote}` : ''}
      </div>
    );
  }

  if (user.role === 'company' && user.companyApprovalStatus === 'pending') {
    banners.push(
      <div
        key="company-pending"
        className="border-l-4 border-[#0F2440] bg-[#FAFBFD] px-4 py-3 text-sm text-[#0F2440]"
      >
        <div className="flex items-start gap-2">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2440]" />
          <span>
            Your company account (<strong>{user.companyName}</strong>) is waiting for platform
            admin approval before you can post jobs.
          </span>
        </div>
      </div>
    );
  }

  if (user.role === 'company' && user.companyApprovalStatus === 'approved' && user.isEmailVerified) {
    banners.push(
      <div
        key="company-ok"
        className="border-l-4 border-emerald-700 bg-emerald-50/60 px-4 py-2.5 text-sm text-[#0F2440]"
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>
            <strong>{user.companyName}</strong> is approved. You&apos;ll be able to post jobs once
            the Jobs module is added in Step 5.
          </span>
        </div>
      </div>
    );
  }

  if (banners.length === 0) return null;

  return <div className="mx-auto mt-4 flex max-w-6xl flex-col gap-2 px-4 sm:px-6">{banners}</div>;
}
