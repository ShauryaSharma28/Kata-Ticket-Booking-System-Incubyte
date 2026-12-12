import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="glass flex flex-col items-center rounded-3xl px-6 py-16 text-center animate-fade-up">
      <span className="mb-5 grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/25 to-glow-500/25 text-brand-200 ring-1 ring-white/10">
        <Icon className="size-8" aria-hidden />
      </span>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      {children && <p className="mt-2 max-w-md text-slate-400">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
