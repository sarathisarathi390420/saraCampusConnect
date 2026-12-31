import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / Masters'];

export default function RegisterPage() {
  const { register } = useAuth();

  const [role, setRole] = useState('student');
  const [colleges, setColleges] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Student & college admin
  const [collegeId, setCollegeId] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1st Year');

  // Company
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [recruiterTitle, setRecruiterTitle] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdInfo, setCreatedInfo] = useState(null);

  useEffect(() => {
    apiRequest('/colleges')
      .then((data) => {
        setColleges(data.colleges || []);
        if (data.colleges?.length > 0) {
          setCollegeId(data.colleges[0]._id);
          setDepartment(data.colleges[0].departments?.[0] || '');
        }
      })
      .catch(() => {});
  }, []);

  const selectedCollege = colleges.find((c) => c._id === collegeId);
  const departments = selectedCollege?.departments || [];

  function handleCollegeChange(newId) {
    setCollegeId(newId);
    const col = colleges.find((c) => c._id === newId);
    setDepartment(col?.departments?.[0] || '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await register({
        name,
        email,
        password,
        role,
        collegeId,
        department,
        year,
        companyName,
        companyWebsite,
        recruiterTitle,
      });
      setCreatedInfo(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (createdInfo) {
    return (
      <main className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <div className="border border-[#D5DCE6] bg-[#FAFBFD] p-6 text-left">
          <h1 className="font-heading text-2xl font-bold text-[#0F2440]">Check your email</h1>
          <p className="mt-2 text-sm text-[#0F2440]">{createdInfo.message}</p>

          {role === 'student' && (
            <p className="mt-3 text-sm text-[#42546E]">
              Your college admin will also confirm your student account before you can mark
              yourself as verified.
            </p>
          )}
          {role === 'company' && (
            <p className="mt-3 text-sm text-[#42546E]">
              The platform admin will review and approve your company before you can post jobs.
            </p>
          )}

          {createdInfo.devPreviewLink && (
            <div className="mt-4 border-l-4 border-[#F59E0B] bg-[#FEF3C7]/50 p-3 text-sm">
              <p className="font-semibold text-[#0F2440]">Local dev verification link:</p>
              <a
                href={createdInfo.devPreviewLink}
                className="mt-1 inline-block break-all font-semibold text-[#0F2440] underline"
              >
                {createdInfo.devPreviewLink}
              </a>
            </div>
          )}

          <div className="mt-6">
            <Link
              to="/"
              className="inline-block bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
            >
              Go to Notice Board
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="text-left">
        <h1 className="font-heading text-2xl font-bold text-[#0F2440]">Create your account</h1>
        <p className="mt-1 text-sm text-[#42546E]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#0F2440] underline underline-offset-2">
            Sign in
          </Link>
        </p>

        {/* Role selector */}
        <div className="mt-6 grid grid-cols-3 border border-[#D5DCE6]">
          {[
            { id: 'student', label: 'Student' },
            { id: 'college_admin', label: 'College Admin' },
            { id: 'company', label: 'Company' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRole(tab.id);
                setError('');
              }}
              className={`py-2.5 text-sm font-semibold transition-colors ${
                role === tab.id
                  ? 'bg-[#0F2440] text-white'
                  : 'bg-[#FAFBFD] text-[#42546E] hover:text-[#0F2440]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="name">
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Verma"
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="reg-email">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'company' ? 'you@company.com' : 'you@college.edu.in'}
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="reg-password">
              Password (at least 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          {(role === 'student' || role === 'college_admin') && (
            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="college">
                College
              </label>
              <select
                id="college"
                required
                value={collegeId}
                onChange={(e) => handleCollegeChange(e.target.value)}
                className="mt-1 w-full border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              >
                {colleges.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          {role === 'student' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="department">
                  Department
                </label>
                <select
                  id="department"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="year">
                  Year
                </label>
                <select
                  id="year"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="mt-1 w-full border border-[#D5DCE6] bg-white px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {role === 'company' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="companyName">
                  Company name
                </label>
                <input
                  id="companyName"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Kestrel Works"
                  className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-[#0F2440]"
                  htmlFor="companyWebsite"
                >
                  Company website
                </label>
                <input
                  id="companyWebsite"
                  type="url"
                  required
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                  placeholder="https://yourcompany.com"
                  className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-[#0F2440]"
                  htmlFor="recruiterTitle"
                >
                  Your role
                </label>
                <input
                  id="recruiterTitle"
                  type="text"
                  value={recruiterTitle}
                  onChange={(e) => setRecruiterTitle(e.target.value)}
                  placeholder="e.g. University Recruiter"
                  className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#0F2440] hover:bg-[#D97706] disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </div>
    </main>
  );
}
