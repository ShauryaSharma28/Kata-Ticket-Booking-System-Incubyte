import { Link } from 'react-router';

/** The EVENTRA wordmark with its gradient "E" badge. */
export function Logo() {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="EVENTRA home">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-glow-500 font-display text-lg font-bold text-white shadow-lg shadow-brand-500/40 transition group-hover:rotate-6">
        E
      </span>
      <span className="font-display text-xl font-bold tracking-[0.18em] text-white">EVENTRA</span>
    </Link>
  );
}
