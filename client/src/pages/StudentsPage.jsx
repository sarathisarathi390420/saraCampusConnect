import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function StudentsPage() {
  const [colleges, setColleges] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [collegeId, setCollegeId] = useState('');
  const [skill, setSkill] = useState('');
  const [q, setQ] = useState('');

  async function loadStudents(filters = {}) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.collegeId) params.set('collegeId', filters.collegeId);
      if (filters.skill) params.set('skill', filters.skill);
      if (filters.q) params.set('q', filters.q);
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/profiles${query}`);
      setStudents(res.students || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    apiRequest('/colleges')
      .then((res) => setColleges(res.colleges || []))
      .catch(() => {});
    loadStudents();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadStudents({ collegeId, skill, q });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 text-left">
      <div className="border-b border-[#D5DCE6] pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#42546E]">Directory</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F2440]">Students</h1>
        <p className="mt-1 text-sm text-[#42546E]">
          Find students across colleges by skill, college, or name.
        </p>

        <form onSubmit={handleSearch} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name..."
            className="border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
          />
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Filter by skill (e.g. React)"
            className="border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
          />
          <select
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            className="border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
          >
            <option value="">All colleges</option>
            {colleges.map((c) => (
              <option key={c.id} value={c.id}>
                {c.shortCode} — {c.city}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-[#42546E]">Loading students...</p>
      ) : students.length === 0 ? (
        <p className="mt-6 border border-[#D5DCE6] bg-[#FAFBFD] p-4 text-sm text-[#42546E]">
          No students matched your search.
        </p>
      ) : (
        <div className="mt-2 divide-y divide-[#D5DCE6] border-b border-[#D5DCE6]">
          {students.map((s) => (
            <article
              key={s.id}
              className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                {s.photoUrl ? (
                  <img
                    src={s.photoUrl}
                    alt={s.name}
                    className="h-12 w-12 shrink-0 border border-[#D5DCE6] object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#D5DCE6] bg-[#FAFBFD] font-heading text-lg font-bold text-[#0F2440]">
                    {s.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/students/${s.id}`}
                      className="font-heading text-lg font-bold text-[#0F2440] hover:underline"
                    >
                      {s.name}
                    </Link>
                    {s.isCollegeVerified && (
                      <span className="inline-flex items-center gap-1 border border-[#D5DCE6] bg-[#FAFBFD] px-2 py-0.5 text-xs font-medium text-[#0F2440]">
                        <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                        Confirmed
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#42546E]">
                    {s.college?.shortCode || 'College'} · {s.department} · {s.year}
                  </p>
                  {s.bio && <p className="mt-1.5 text-sm text-[#0F2440]">{s.bio}</p>}

                  {s.skills?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.skills.map((sk) => (
                        <span
                          key={sk}
                          className="border border-[#D5DCE6] bg-white px-2 py-0.5 text-xs font-medium text-[#0F2440]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <Link
                to={`/students/${s.id}`}
                className="shrink-0 border border-[#D5DCE6] px-3 py-1.5 text-xs font-semibold text-[#0F2440] hover:bg-[#FAFBFD]"
              >
                View profile
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
