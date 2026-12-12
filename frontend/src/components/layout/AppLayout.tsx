import { LogOut, ShieldCheck } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { cn } from '../../lib/cn';
import { useToast } from '../ui/Toast';
import { Logo } from './Logo';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn('rounded-lg px-3 py-2 text-sm font-medium transition', isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white');

function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    navigate('/');
    logout();
    toast('You have been logged out.', 'info');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-night-950/70 backdrop-blur-xl">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        {user && (
          <div className="ml-4 hidden items-center gap-1 sm:flex">
            <NavLink to="/" end className={navLinkClass}>
              Discover
            </NavLink>
          </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              {isAdmin && (
                <span className="hidden items-center gap-1 rounded-full border border-aqua-400/30 bg-aqua-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-200 sm:inline-flex">
                  <ShieldCheck className="size-3.5" aria-hidden /> Admin
                </span>
              )}
              <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 text-sm text-slate-200">
                <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-glow-500 text-xs font-bold text-white" aria-hidden>
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-28 truncate">{user.name.split(' ')[0]}</span>
              </span>
              <button onClick={handleLogout} aria-label="Log out" title="Log out" className="grid size-9 cursor-pointer place-items-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white">
                <LogOut className="size-4.5" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:text-white">
                Log in
              </Link>
              <Link to="/register" className="rounded-xl bg-gradient-to-r from-brand-500 to-glow-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:brightness-110">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

/** Navigation bar, page content and footer shared by every page except login and register. */
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-500">
        <p>
          <span className="font-display font-semibold tracking-widest text-slate-300">EVENTRA</span> · Your Events. Your Experiences. One Destination.
        </p>
      </footer>
    </div>
  );
}
