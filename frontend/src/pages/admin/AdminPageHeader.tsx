import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

/** Back link and title shared by the create and edit pages. */
export function AdminPageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-8">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white">
        <ArrowLeft className="size-4" aria-hidden /> All events
      </Link>
      <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
      <p className="mt-2 text-slate-400">{subtitle}</p>
    </header>
  );
}
