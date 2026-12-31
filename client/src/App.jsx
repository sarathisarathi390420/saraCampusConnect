import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import StatusBanner from './components/StatusBanner';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import CollegeAdminPage from './pages/CollegeAdminPage';
import PlatformAdminPage from './pages/PlatformAdminPage';
import ProfilePage from './pages/ProfilePage';
import StudentsPage from './pages/StudentsPage';
import StudentDetailPage from './pages/StudentDetailPage';

function StepPlaceholder({ title, stepLabel, description }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 text-left">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#42546E]">{stepLabel}</p>
      <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F2440]">{title}</h1>
      <p className="mt-2 max-w-xl text-sm text-[#42546E]">{description}</p>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-white text-[#0F2440]">
          <Navbar />
          <StatusBanner />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/college-admin" element={<CollegeAdminPage />} />
            <Route path="/platform-admin" element={<PlatformAdminPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/students/:id" element={<StudentDetailPage />} />
            <Route
              path="/projects"
              element={
                <StepPlaceholder
                  title="Projects & Certificates"
                  stepLabel="Coming in Step 3"
                  description="Once we finish Step 1 (login & approvals) and Step 2 (student profiles), this feed will show searchable projects across all colleges."
                />
              }
            />
            <Route
              path="/jobs"
              element={
                <StepPlaceholder
                  title="Jobs & Internships"
                  stepLabel="Coming in Step 5"
                  description="Approved companies will post jobs and internships here, and students will be able to apply for free."
                />
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
