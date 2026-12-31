import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, FileText, Mail, Phone } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function StudentDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/profiles/${id}`)
      .then((res) => setStudent(res.profile))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 text-left">
        <p className="text-sm text-[#42546E]">Loading profile...</p>
      </main>
    );
  }

  if (error || !student) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 text-left">
        <p className="text-sm text-red-800">{error || 'Profile not found.'}</p>
        <Link to="/students" className="mt-3 inline-block text-sm font-semibold underline">
          Back to students
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 text-left">
      <Link to="/students" className="text-xs font-semibold text-[#42546E] hover:text-[#0F2440]">
        &larr; All students
      </Link>

      <div className="mt-4 flex flex-col gap-5 border-b border-[#D5DCE6] pb-6 sm:flex-row sm:items-start">
        {student.photoUrl ? (
          <img
            src={student.photoUrl}
            alt={student.name}
            className="h-24 w-24 shrink-0 border border-[#D5DCE6] object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center border border-[#D5DCE6] bg-[#FAFBFD] font-heading text-3xl font-bold text-[#0F2440]">
            {student.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-[#0F2440]">{student.name}</h1>
            {student.isCollegeVerified && (
              <span className="inline-flex items-center gap-1 border border-[#D5DCE6] bg-[#FAFBFD] px-2 py-0.5 text-xs font-semibold text-[#0F2440]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                College confirmed
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#42546E]">
            {student.college?.name} · {student.department} · {student.year}
            {student.graduationYear ? ` · Class of ${student.graduationYear}` : ''}
            {student.gpa ? ` · GPA: ${student.gpa}` : ''}
          </p>
          {student.bio && <p className="mt-3 max-w-2xl text-[15px] text-[#0F2440]">{student.bio}</p>}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-6 md:col-span-8">
          <section>
            <h2 className="font-heading text-lg font-bold text-[#0F2440]">Skills</h2>
            {student.skills?.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {student.skills.map((sk) => (
                  <span
                    key={sk}
                    className="border border-[#D5DCE6] bg-[#FAFBFD] px-2.5 py-1 text-xs font-semibold text-[#0F2440]"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#42546E]">No skills listed yet.</p>
            )}
          </section>

          <section className="border-t border-[#D5DCE6] pt-5">
            <h2 className="font-heading text-lg font-bold text-[#0F2440]">Links &amp; Resume</h2>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              {student.githubUrl && (
                <a
                  href={student.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#0F2440] underline"
                >
                  GitHub
                </a>
              )}
              {student.linkedinUrl && (
                <a
                  href={student.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#0F2440] underline"
                >
                  LinkedIn
                </a>
              )}
              {student.portfolioUrl && (
                <a
                  href={student.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#0F2440] underline"
                >
                  Portfolio
                </a>
              )}
              {student.resumeUrl && (
                <a
                  href={student.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F2440] underline"
                >
                  <FileText className="h-4 w-4" />
                  <span>{student.resumeFilename || 'Resume (PDF)'}</span>
                </a>
              )}
              {!student.githubUrl &&
                !student.linkedinUrl &&
                !student.portfolioUrl &&
                !student.resumeUrl && (
                  <p className="text-sm text-[#42546E]">No links or resume added yet.</p>
                )}
            </div>
          </section>
        </div>

        <aside className="border border-[#D5DCE6] bg-[#FAFBFD] p-4 md:col-span-4">
          <h2 className="font-heading text-sm font-bold uppercase tracking-wide text-[#42546E]">
            Contact
          </h2>
          {student.contactVisible ? (
            <div className="mt-3 space-y-2 text-sm text-[#0F2440]">
              {student.email && (
                <p className="flex items-center gap-2 break-all">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>{student.email}</span>
                </p>
              )}
              {student.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{student.phone}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-[#42546E]">
              Contact details are hidden by this student&apos;s privacy settings.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
