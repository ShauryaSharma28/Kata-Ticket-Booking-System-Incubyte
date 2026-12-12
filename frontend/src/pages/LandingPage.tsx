import { ArrowRight, Search, ShieldCheck, Ticket } from 'lucide-react';
import { Link } from 'react-router';
import { CATEGORIES, type Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

const HERO_IMAGE = photo('1470229722913-7c0e2dbbafd3');

const CATEGORY_IMAGES: Record<Category, string> = {
  concert: photo('1514525253161-7a46d19cd819'),
  conference: photo('1540575467063-178a50c2df87'),
  sports: photo('1574629810360-7efbbe195018'),
  theatre: photo('1503095396549-807759245b35'),
};

const STEPS = [
  { icon: Search, title: 'Discover', text: 'Search by name, venue, category, date or price to find your next night out.' },
  { icon: Ticket, title: 'Book', text: 'Pick how many tickets you need and confirm. Seats are held instantly.' },
  { icon: ShieldCheck, title: 'Go', text: 'Your bookings are saved to your account, and you can cancel before the event starts.' },
];

/** Lands logged-out visitors; categories send them to log in, then straight to that category. */
export function LandingPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <img src={HERO_IMAGE} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night-950 via-night-950/85 to-night-950/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night-950 via-transparent to-transparent" />
        <div className="mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6">
          <div className="max-w-2xl animate-fade-up">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-brand-200 backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-glow-400" aria-hidden /> Live events, booked in seconds
            </p>
            <h1 className="text-5xl font-bold leading-[1.05] text-white sm:text-7xl">
              Your events. <span className="text-gradient">Your experiences.</span> One destination.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-300">
              Concerts, conferences, sports and theatre, all in one place. Find what moves you and grab your seats before they're gone.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex h-13 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-glow-500 px-7 font-semibold text-white shadow-xl shadow-brand-500/40 transition hover:brightness-110">
                Get started, it's free <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link to="/login" className="inline-flex h-13 items-center rounded-xl border border-white/15 bg-white/5 px-7 font-semibold text-white backdrop-blur transition hover:bg-white/10">
                I have an account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 id="categories-heading" className="text-3xl font-bold text-white sm:text-4xl">
          Find your <span className="text-gradient">scene</span>
        </h2>
        <p className="mt-2 text-slate-400">Four worlds of live experiences, one account.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const style = CATEGORY_STYLES[category];
            const Icon = style.icon;
            return (
              <Link
                key={category}
                to={`/login?redirect=${encodeURIComponent(`/?category=${category}`)}`}
                className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 p-6 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-500/20"
              >
                <img src={CATEGORY_IMAGES[category]} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
                <span className={`mb-3 grid size-11 place-items-center rounded-xl bg-gradient-to-br text-white ${style.gradient}`}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="font-display text-2xl font-bold text-white">{style.plural}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-sm text-slate-300 transition group-hover:text-white">
                  Explore <ArrowRight className="size-3.5 transition group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="glass rounded-[2rem] p-8 sm:p-12">
          <h2 id="how-heading" className="text-3xl font-bold text-white">How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative">
                <span className="font-display text-6xl font-bold text-white/5">0{index + 1}</span>
                <span className="-mt-8 mb-3 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-glow-500 text-white shadow-lg shadow-brand-500/30">
                  <step.icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-slate-400">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
