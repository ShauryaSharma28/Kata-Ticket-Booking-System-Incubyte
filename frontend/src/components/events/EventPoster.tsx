import { useState } from 'react';
import type { Category } from '../../api/types';
import { CATEGORY_STYLES } from '../../lib/categories';
import { cn } from '../../lib/cn';

interface EventPosterProps {
  imageUrl: string | null;
  category: Category;
  className?: string;
  /** Load straight away (for the hero) instead of when scrolled into view. */
  eager?: boolean;
}

/**
 * The event's photo, or, when there is none or it fails to load, a generated
 * poster in the category's colours. Decorative: the event name is always shown as text nearby.
 */
export function EventPoster({ imageUrl, category, className, eager = false }: EventPosterProps) {
  const [failed, setFailed] = useState(false);
  const style = CATEGORY_STYLES[category];

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={cn('size-full object-cover', className)}
      />
    );
  }

  const Icon = style.icon;
  return (
    <div data-testid="generated-poster" aria-hidden className={cn('relative size-full overflow-hidden bg-gradient-to-br', style.gradient, className)}>
      <div className="absolute -right-10 -top-10 size-48 rounded-full bg-white/15 blur-2xl" />
      <div className="absolute -bottom-16 -left-8 size-56 rounded-full bg-black/30 blur-2xl" />
      <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.25)_0_2px,transparent_2px_18px)]" />
      <Icon className="absolute bottom-4 right-4 size-24 text-white/25" strokeWidth={1.25} />
    </div>
  );
}
