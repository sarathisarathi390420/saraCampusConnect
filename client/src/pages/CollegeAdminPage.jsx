import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function CollegeAdminPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('pending');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadStudents(status) {
    setLoading(true);
    setError('');
    try {
      const query = status === 'all' ? '' : `?status=${status}`;
      const res = await apiRequest(`/admin/college/students${query}`);
      setStudents(res.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'college_admin') {
      loadStudents(filter);
    }
  }, [user, filter]);

  async function updateStatus(studentId, status) {
    try {
      await apiRequest(`/admin/college/students/${studentId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadStudents(filter);
    } catch (err) {
      setError(err.message);
    }
  }

  if (user?.role !== 'college_admin') {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="text-sm text-[#42546E]">Only college admins can view this page.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 text-left">
      <div className="border-b border-[#D5DCE6] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#42546E]">
          College Admin · {user.college?.name}
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F2440]">
          Student Confirmations
        </h1>
        <p className="mt-1 text-sm text-[#42546E]">
          Confirm that students who signed up actually belong to your college.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {['pending', 'approved', 'rejected', 'all'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`border px-3 py-1.5 text-sm font-semibold capitalize ${
              filter === tab
                ? 'border-[#0F2440] bg-[#0F2440] text-white'
                : 'border-[#D5DCE6] bg-white text-[#0F2440] hover:bg-[#FAFBFD]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-[#42546E]">Loading students...</p>
      ) : students.length === 0 ? (
        <p className="mt-6 border border-[#D5DCE6] bg-[#FAFBFD] p-4 text-sm text-[#42546E]">
          No {filter === 'all' ? '' : filter} students found.
        </p>
      ) : (
        <div className="mt-6 divide-y divide-[#D5DCE6] border-y border-[#D5DCE6]">
          {students.map((s) => (
            <div
              key={s._id}
              className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading text-base font-bold text-[#0F2440]">{s.name}</p>
                  <span className="border border-[#D5DCE6] px-2 py-0.5 text-xs font-medium text-[#42546E]">
                    {s.collegeApprovalStatus}
                  </span>
                  {!s.isEmailVerified && (
                    <span className="bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#0F2440]">
                      email unverified
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-[#42546E]">
                  {s.email} · {s.department} · {s.year}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {s.collegeApprovalStatus !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(s._id, 'approved')}
                    className="bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-[#0F2440] hover:bg-[#D97706]"
                  >
                    Approve
                  </button>
                )}
                {s.collegeApprovalStatus !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(s._id, 'rejected')}
                    className="border border-[#D5DCE6] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2440] hover:bg-[#FAFBFD]"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
