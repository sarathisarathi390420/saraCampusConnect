import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Upload, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, apiUpload } from '../lib/api';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form state
  const [bio, setBio] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [gpa, setGpa] = useState('');
  const [phone, setPhone] = useState('');
  const [showContactToCompanies, setShowContactToCompanies] = useState(false);

  useEffect(() => {
    if (user?.role !== 'student') {
      setLoading(false);
      return;
    }

    apiRequest('/profiles/me')
      .then((res) => {
        const p = res.profile;
        setProfile(p);
        setBio(p.bio || '');
        setSkillsText((p.skills || []).join(', '));
        setGithubUrl(p.githubUrl || '');
        setLinkedinUrl(p.linkedinUrl || '');
        setPortfolioUrl(p.portfolioUrl || '');
        setGraduationYear(p.graduationYear || '');
        setGpa(p.gpa || '');
        setPhone(p.phone || '');
        setShowContactToCompanies(Boolean(p.showContactToCompanies));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await apiRequest('/profiles/me', {
        method: 'PUT',
        body: JSON.stringify({
          bio,
          skills,
          githubUrl,
          linkedinUrl,
          portfolioUrl,
          graduationYear,
          gpa,
          phone,
          showContactToCompanies,
        }),
      });
      setProfile(res.profile);
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await apiUpload('/profiles/me/photo', formData);
      setProfile(res.profile);
      setMessage('Profile photo updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleResumeChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await apiUpload('/profiles/me/resume', formData);
      setProfile(res.profile);
      setMessage('Resume uploaded.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingResume(false);
    }
  }

  if (!user || user.role !== 'student') {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 text-left">
        <p className="text-sm text-[#42546E]">
          Sign in with a student account to edit your student profile.
        </p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 text-left">
        <p className="text-sm text-[#42546E]">Loading profile...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 text-left">
      <div className="flex flex-col justify-between gap-4 border-b border-[#D5DCE6] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#42546E]">
            Student Profile
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F2440]">{user.name}</h1>
          <p className="mt-0.5 text-sm text-[#42546E]">
            {user.college?.name} · {user.department} · {user.year}
          </p>
        </div>

        <Link
          to={`/students/${user.id}`}
          className="border border-[#D5DCE6] px-3 py-1.5 text-sm font-semibold text-[#0F2440] hover:bg-[#FAFBFD]"
        >
          View public profile
        </Link>
      </div>

      {error && (
        <div className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">
          {error}
        </div>
      )}
      {message && (
        <div className="mt-4 border-l-4 border-emerald-700 bg-emerald-50 px-3 py-2 text-sm text-emerald-950">
          {message}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
        {/* Left column: Photo & Resume */}
        <section className="space-y-6 md:col-span-4">
          <div className="border border-[#D5DCE6] bg-[#FAFBFD] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#42546E]">Photo</p>
            <div className="mt-3 flex items-center gap-4">
              {profile?.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={user.name}
                  className="h-20 w-20 border border-[#D5DCE6] object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center border border-[#D5DCE6] bg-white font-heading text-2xl font-bold text-[#0F2440]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#0F2440] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2440] hover:bg-[#FAFBFD]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingPhoto ? 'Uploading...' : 'Change photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="hidden"
                    disabled={uploadingPhoto}
                  />
                </label>
                <p className="mt-1.5 text-xs text-[#42546E]">JPG, PNG, or WEBP. Max 2 MB.</p>
              </div>
            </div>
          </div>

          <div className="border border-[#D5DCE6] bg-[#FAFBFD] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#42546E]">Resume (PDF)</p>
            {profile?.resumeUrl ? (
              <div className="mt-2.5">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2440] underline"
                >
                  <FileText className="h-4 w-4" />
                  <span>{profile.resumeFilename || 'View uploaded resume'}</span>
                </a>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#42546E]">No resume uploaded yet.</p>
            )}

            <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border border-[#0F2440] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2440] hover:bg-[#FAFBFD]">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingResume ? 'Uploading...' : 'Upload PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeChange}
                className="hidden"
                disabled={uploadingResume}
              />
            </label>
            <p className="mt-1.5 text-xs text-[#42546E]">PDF only. Max 5 MB.</p>
          </div>
        </section>

        {/* Right column: Details & Privacy */}
        <form onSubmit={handleSave} className="space-y-4 md:col-span-8">
          <div>
            <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="bio">
              Short bio
            </label>
            <textarea
              id="bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What are you building or learning right now?"
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="skills">
              Skills (comma-separated)
            </label>
            <input
              id="skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="React, Node.js, PostgreSQL, Python"
              className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="gradYear">
                Expected graduation year
              </label>
              <input
                id="gradYear"
                type="text"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="2028"
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="gpa">
                CGPA / Grade (optional)
              </label>
              <input
                id="gpa"
                type="text"
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                placeholder="8.6 / 10"
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="github">
                GitHub URL
              </label>
              <input
                id="github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="linkedin">
                LinkedIn URL
              </label>
              <input
                id="linkedin"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2440]" htmlFor="portfolio">
                Portfolio URL
              </label>
              <input
                id="portfolio"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yoursite.dev"
                className="mt-1 w-full border border-[#D5DCE6] px-3 py-2 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>
          </div>

          {/* Privacy section */}
          <div className="border border-[#D5DCE6] bg-[#FAFBFD] p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0F2440]" />
              <p className="font-heading text-sm font-bold text-[#0F2440]">Contact Privacy</p>
            </div>
            <p className="mt-1 text-xs text-[#42546E]">
              By default, your email and phone number are hidden on your public profile.
            </p>

            <div className="mt-3">
              <label className="block text-xs font-semibold text-[#0F2440]" htmlFor="phone">
                Phone number (optional)
              </label>
              <input
                id="phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full border border-[#D5DCE6] bg-white px-3 py-1.5 text-sm text-[#0F2440] focus:border-[#0F2440] focus:outline-none"
              />
            </div>

            <label className="mt-3 flex items-start gap-2.5 text-sm text-[#0F2440]">
              <input
                type="checkbox"
                checked={showContactToCompanies}
                onChange={(e) => setShowContactToCompanies(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#0F2440]"
              />
              <span>Allow approved companies to see my email and phone number</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#0F2440] hover:bg-[#D97706] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </main>
  );
}
