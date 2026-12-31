import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SAMPLE_EVENTS = [
  {
    id: 'ev-1',
    type: 'Hackathon',
    title: 'MIET 24-Hour Civic Tech Hackathon',
    college: 'MIET, Chennai',
    date: 'Jan 18–19, 2027',
    venue: 'Main Auditorium, Block B',
    deadline: 'Closes Jan 12',
    fee: 'Rs. 250 / team',
    seatsLeft: '14 seats left',
  },
  {
    id: 'ev-2',
    type: 'Symposium',
    title: 'Embedded Systems & Robotics Meet',
    college: 'BCC, Bengaluru',
    date: 'Jan 25, 2027',
    venue: 'ECE Seminar Hall',
    deadline: 'Closes Jan 20',
    fee: 'Rs. 150',
    seatsLeft: '28 seats left',
  },
  {
    id: 'ev-3',
    type: 'Workshop',
    title: 'PostgreSQL Indexing & Query Tuning Lab',
    college: 'PIDE, Pune',
    date: 'Feb 2, 2027',
    venue: 'Lab 3, CS Building',
    deadline: 'Closes Jan 29',
    fee: 'Rs. 100',
    seatsLeft: '9 seats left',
  },
];

const SAMPLE_PROJECTS = [
  {
    id: 'pr-1',
    title: 'BusTrack — Live Hostel & Campus Shuttle Map',
    student: 'Riya Sharma',
    college: 'MIET · Computer Science · 3rd Year',
    summary:
      'Tracks the 4 campus shuttle buses using an ESP32 GPS module and shows live ETAs on a lightweight mobile page.',
    tech: ['React', 'Node.js', 'MQTT', 'Leaflet'],
    likes: 42,
  },
  {
    id: 'pr-2',
    title: 'ExamPaper Archive with Full-Text Search',
    student: 'Arjun Menon',
    college: 'CNEC · Information Technology · 4th Year',
    summary:
      'Organized 600+ previous semester question papers by subject code and topic so juniors can find them without digging through WhatsApp groups.',
    tech: ['Express', 'MongoDB', 'Tesseract OCR'],
    likes: 67,
  },
  {
    id: 'pr-3',
    title: 'Low-Cost Soil Moisture Logger for Polyhouses',
    student: 'Sneha Kulkarni',
    college: 'PIDE · Mechanical Engineering · 3rd Year',
    summary:
      'Solar-powered sensor node that logs moisture every 30 minutes and alerts farm caretakers over SMS when readings drop.',
    tech: ['Arduino', 'Python', 'LoRa'],
    likes: 31,
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Compact notice header — straight to the board, no giant slogan */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#D5DCE6] pb-6 sm:flex-row sm:items-end">
        <div className="text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#42546E]">
            Campus Notice Board
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F2440] sm:text-3xl">
            Upcoming events &amp; recent student work
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-[#42546E]">
            Events posted by colleges across campuses, alongside projects students built this
            semester.
          </p>
        </div>

        {!user && (
          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/register"
              className="bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
            >
              Post your work
            </Link>
            <Link
              to="/login"
              className="border border-[#D5DCE6] px-4 py-2 text-sm font-semibold text-[#0F2440] hover:bg-[#FAFBFD]"
            >
              Sign in
            </Link>
          </div>
        )}
      </div>

      {/* Main two-column notice board */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left column: Pinned Event Notices */}
        <section className="lg:col-span-5">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-heading text-xl font-bold text-[#0F2440]">
              Pinned Events
            </h2>
            <span className="text-xs text-[#42546E]">Sample notices (live in Step 4)</span>
          </div>

          <div className="flex flex-col gap-4">
            {SAMPLE_EVENTS.map((ev) => (
              <article
                key={ev.id}
                className="relative border border-[#D5DCE6] border-t-4 border-t-[#0F2440] bg-[#FAFBFD] p-4 text-left"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#42546E]">
                    {ev.type} · {ev.college}
                  </span>
                  <span className="bg-[#F59E0B] px-2 py-0.5 text-xs font-bold text-[#0F2440]">
                    {ev.deadline}
                  </span>
                </div>

                <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-[#0F2440]">
                  {ev.title}
                </h3>

                <div className="mt-3 space-y-1 text-sm text-[#42546E]">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#0F2440]" />
                    <span>{ev.date}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#0F2440]" />
                    <span>{ev.venue}</span>
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#D5DCE6] pt-2.5 text-xs font-semibold text-[#0F2440]">
                  <span>{ev.fee}</span>
                  <span className="text-[#42546E]">{ev.seatsLeft}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right column: Student Projects Portfolio List */}
        <section className="lg:col-span-7">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-heading text-xl font-bold text-[#0F2440]">
              Student Projects
            </h2>
            <span className="text-xs text-[#42546E]">Sample list (live in Step 3)</span>
          </div>

          <div className="divide-y divide-[#D5DCE6] border-y border-[#D5DCE6]">
            {SAMPLE_PROJECTS.map((proj) => (
              <article key={proj.id} className="py-5 text-left">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0F2440]">
                      {proj.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#42546E]">
                      {proj.student} · {proj.college}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-[#42546E]">
                    {proj.likes} likes
                  </span>
                </div>

                <p className="mt-2.5 text-[15px] leading-relaxed text-[#0F2440]">
                  {proj.summary}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.tech.map((t) => (
                      <span
                        key={t}
                        className="border border-[#D5DCE6] bg-white px-2 py-0.5 text-xs font-medium text-[#0F2440]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2440]">
                    View details <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
