/**
 * Slowly drifting coloured glows behind every page, plus a faint grain.
 * Purely decorative, so hidden from assistive technology.
 */
export function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-40 -top-40 size-[38rem] rounded-full bg-brand-600/25 blur-[120px] animate-aurora" />
      <div className="absolute -right-32 top-1/4 size-[32rem] rounded-full bg-glow-500/15 blur-[120px] animate-aurora [animation-delay:-8s]" />
      <div className="absolute -bottom-48 left-1/3 size-[36rem] rounded-full bg-aqua-400/10 blur-[130px] animate-aurora [animation-delay:-15s]" />
      <div className="absolute inset-0 opacity-[0.035] [background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E&quot;)]" />
    </div>
  );
}
