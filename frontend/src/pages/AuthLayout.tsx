import { Sparkles, Ticket } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '../components/layout/Logo';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1600&q=80&auto=format&fit=crop';

/** Split screen for login and registration: a live-crowd photo on one side, the form on the other. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden lg:block">
        <img src={HERO_IMAGE} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/60 to-brand-900/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-night-950/80" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div className="max-w-md animate-fade-up">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-brand-200 backdrop-blur">
              <Sparkles className="size-3.5" aria-hidden /> Concerts · Conferences · Sports · Theatre
            </p>
            <h2 className="text-5xl font-bold leading-tight text-white">
              Your events. <span className="text-gradient">Your experiences.</span>
            </h2>
            <p className="mt-4 text-lg text-slate-300">One destination for every night worth remembering.</p>
            <div className="glass mt-8 inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-200">
              <span className="grid size-9 place-items-center rounded-xl bg-brand-500/20 text-brand-300">
                <Ticket className="size-5" aria-hidden />
              </span>
              Book in seconds. Your seats are held the moment you confirm.
            </div>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <p className="mt-2 text-slate-400">{subtitle}</p>
          <div className="glass mt-8 rounded-3xl p-6 sm:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
