import { Drama, Music, Presentation, Trophy, type LucideIcon } from 'lucide-react';
import type { Category } from '../api/types';

interface CategoryStyle {
  label: string;
  plural: string;
  icon: LucideIcon;
  /** Gradient used for generated posters and accents. */
  gradient: string;
  /** Text and border colour for category chips. */
  chip: string;
}

export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  concert: { label: 'Concert', plural: 'Concerts', icon: Music, gradient: 'from-fuchsia-600 via-violet-700 to-indigo-900', chip: 'text-fuchsia-200 border-fuchsia-300/30' },
  conference: { label: 'Conference', plural: 'Conferences', icon: Presentation, gradient: 'from-sky-500 via-blue-700 to-indigo-900', chip: 'text-sky-200 border-sky-300/30' },
  sports: { label: 'Sports', plural: 'Sports', icon: Trophy, gradient: 'from-emerald-500 via-teal-700 to-cyan-900', chip: 'text-emerald-200 border-emerald-300/30' },
  theatre: { label: 'Theatre', plural: 'Theatre', icon: Drama, gradient: 'from-amber-500 via-rose-600 to-purple-900', chip: 'text-amber-200 border-amber-300/30' },
};
