import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }) =>
    `text-[15px] font-medium transition-colors ${
      isActive
        ? 'text-[#0F2440] underline decoration-2 decoration-[#F59E0B] underline-offset-4'
        : 'text-[#42546E] hover:text-[#0F2440]'
    }`;

  return (
    <header className="border-b border-[#D5DCE6] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="font-heading text-xl font-bold tracking-tight text-[#0F2440]"
          >
            CampusConnect
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Notice Board
            </NavLink>
            <NavLink to="/projects" className={navLinkClass}>
              Projects
            </NavLink>
            <NavLink to="/students" className={navLinkClass}>
              Students
            </NavLink>
            <NavLink to="/jobs" className={navLinkClass}>
              Jobs
            </NavLink>
            {user?.role === 'student' && (
              <NavLink to="/profile" className={navLinkClass}>
                My Profile
              </NavLink>
            )}
            {user?.role === 'college_admin' && (
              <NavLink to="/college-admin" className={navLinkClass}>
                Student Approvals
              </NavLink>
            )}
            {user?.role === 'platform_admin' && (
              <NavLink to="/platform-admin" className={navLinkClass}>
                Platform Admin
              </NavLink>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <div className="text-right leading-tight">
                <p className="text-sm font-semibold text-[#0F2440]">{user.name}</p>
                <p className="text-xs text-[#42546E]">
                  {user.role === 'student' && (user.college?.shortCode || 'Student')}
                  {user.role === 'college_admin' && `${user.college?.shortCode || 'College'} Admin`}
                  {user.role === 'company' && user.companyName}
                  {user.role === 'platform_admin' && 'Platform Admin'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="border border-[#D5DCE6] px-3 py-1.5 text-sm font-medium text-[#0F2440] hover:bg-[#FAFBFD]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-[#0F2440] hover:underline underline-offset-4"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440] hover:bg-[#D97706]"
              >
                Join CampusConnect
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="p-1.5 text-[#0F2440] md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#D5DCE6] bg-[#FAFBFD] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setOpen(false)}>
              Notice Board
            </NavLink>
            <NavLink to="/projects" className={navLinkClass} onClick={() => setOpen(false)}>
              Projects
            </NavLink>
            <NavLink to="/students" className={navLinkClass} onClick={() => setOpen(false)}>
              Students
            </NavLink>
            <NavLink to="/jobs" className={navLinkClass} onClick={() => setOpen(false)}>
              Jobs
            </NavLink>
            {user?.role === 'student' && (
              <NavLink to="/profile" className={navLinkClass} onClick={() => setOpen(false)}>
                My Profile
              </NavLink>
            )}
            {user?.role === 'college_admin' && (
              <NavLink
                to="/college-admin"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                Student Approvals
              </NavLink>
            )}
            {user?.role === 'platform_admin' && (
              <NavLink
                to="/platform-admin"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                Platform Admin
              </NavLink>
            )}
            <div className="mt-2 border-t border-[#D5DCE6] pt-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#0F2440]">{user.name}</p>
                    <p className="text-xs text-[#42546E]">{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="border border-[#D5DCE6] bg-white px-3 py-1.5 text-sm font-medium text-[#0F2440]"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="border border-[#D5DCE6] bg-white px-4 py-2 text-sm font-semibold text-[#0F2440]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0F2440]"
                  >
                    Join CampusConnect
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
