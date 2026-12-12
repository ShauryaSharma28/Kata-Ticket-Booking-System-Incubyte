import type { Category } from '../../api/types';
import { CATEGORY_STYLES } from '../../lib/categories';
import { cn } from '../../lib/cn';

export function CategoryChip({ category, className }: { category: Category; className?: string }) {
  const style = CATEGORY_STYLES[category];
  const Icon = style.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border bg-night-950/70 px-2.5 py-1 text-xs font-semibold capitalize backdrop-blur', style.chip, className)}>
      <Icon className="size-3.5" aria-hidden />
      {category}
    </span>
  );
}
