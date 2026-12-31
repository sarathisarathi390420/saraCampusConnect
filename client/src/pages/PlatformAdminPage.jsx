import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function PlatformAdminPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('pending');
  const [companies, setCompanies] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add college form
  const [colName, setColName] = useState('');
  const [colCode, setColCode] = useState('');
  const [colCity, setColCity] = useState('');
  const [colMsg, setColMsg] = useState('');

  async function loadData(status) {
    setLoading(true);
    setError('');
    try {
      const query = status === 'all' ? '' : `?status=${status}`;
      const [compRes, colRes] = await Promise.all([
        apiRequest(`/admin/platform/companies${query}`),
        apiRequest('/colleges'),
      ]);
      setCompanies(compRes.companies || []);
      setColleges(colRes.colleges || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'platform_admin') {
      loadData(filter);
    }
  }, [user, filter]);

  async function updateCompany(id, status) {
    try {
      await apiRequest(`/admin/platform/companies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadData(filter);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddCollege(e) {
    e.preventDefault();
    setColMsg('');
    setError('');
    try {
      await apiRequest('/admin/platform/colleges', {
        method: 'POST',
        body: JSON.stringify({ name: colName, shortCode: colCode, city: colCity }),
      });
      setColName('');
      setColCode('');
      setColCity('');
      setColMsg('College added.');
      loadData(filter);
    } catch (err) {
      setError(err.message);
    }
  }

  if (user?.role !== 'platform_admin') {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="text-sm text-[#42546E]">Only the platform admin can view this page.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 text-left">
      <div className="border-b border-[#D5DCE6] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#42546E]">
          Platform Admin
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F2440]">
          Company Approvals &amp; Colleges
        </h1>
        <p className="mt-1 text-sm text-[#42546E]">
          Review companies before they can post jobs or browse student profiles.
        </p>
      </div>

      {error && (
        <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
          {error}
        </div>
      )}

      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-[#0F2440]">Companies</h2>
          <div className="flex flex-wrap gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`border px-3 py-1 text-xs font-semibold capitalize ${
                  filter === tab
                    ? 'border-[#0F2440] bg-[#0F2440] text-white'
                    : 'border-[#D5DCE6] bg-white text-[#0F2440]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-[#42546E]">Loading...</p>
        ) : companies.length === 0 ? (
          <p className="mt-4 border border-[#D5DCE6] bg-[#FAFBFD] p-4 text-sm text-[#42546E]">
            No {filter === 'all' ? '' : filter} companies found.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#D5DCE6] border-y border-[#D5DCE6]">
            {companies.map((c) => (
              <div
                key={c._id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-base font-bold text-[#0F2440]">
                      {c.companyName}
                    </p>
                    <span className="border border-[#D5DCE6] px-2 py-0.5 text-xs font-medium text-[#42546E]">
                      {c.companyApprovalStatus}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-[#42546E]">
                    {c.name} ({c.recruiterTitle}) · {c.email}
                  </p>
                  <a
                    href={c.companyWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-block text-xs font-semibold text-[#0F2440] underline"
                  >
                    {c.companyWebsite}
                  </a>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {c.companyApprovalStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => updateCompany(c._id, 'approved')}
                      className="bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-[#0F2440] hover:bg-[#D97706]"
                    >
                      Approve
                    </button>
                  )}
                  {c.companyApprovalStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => updateCompany(c._id, 'rejected')}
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
      </section>

      <section className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0F2440]">Registered Colleges</h2>
          <ul className="mt-3 divide-y divide-[#D5DCE6] border-y border-[#D5DCE6]">
            {colleges.map((col) => (
              <li key={col._id} className="py-2.5 text-sm">
                <span className="font-semibold text-[#0F2440]">{col.name}</span>{' '}
                <span className="text-[#42546E]">
                  ({col.shortCode}) · {col.city}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleAddCollege} className="border border-[#D5DCE6] bg-[#FAFBFD] p-5">
          <h3 className="font-heading text-base font-bold text-[#0F2440]">Add a college</h3>
          {colMsg && <p className="mt-2 text-xs font-semibold text-emerald-800">{colMsg}</p>}
          <div className="mt-3 space-y-3">
            <input
              type="text"
              required
              placeholder="College full name"
              value={colName}
              onChange={(e) => setColName(e.target.value)}
              className="w-full border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Short code (e.g. NITK)"
                value={colCode}
                onChange={(e) => setColCode(e.target.value)}
                className="w-full border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440]"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={colCity}
                onChange={(e) => setColCity(e.target.value)}
                className="w-full border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
            >
              Add college
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
