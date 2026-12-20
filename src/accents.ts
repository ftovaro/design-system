// Accent colors: identity for a section or a kind of thing (an icon chip, a sparkline),
// never status. Classes are written out whole so Tailwind finds them (theme.css points
// @source at this package).

export type Accent =
  | 'primary' | 'orange' | 'amber' | 'lime' | 'emerald' | 'teal'
  | 'sky' | 'blue' | 'indigo' | 'violet' | 'fuchsia' | 'rose'

// Icon chip: tinted background, the accent on the icon (600 on light, 400 on dark).
export const accentChip: Record<Accent, string> = {
  primary: 'bg-primary/10 text-primary',
  orange: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
  amber: 'bg-amber-500/12 text-amber-700 dark:text-amber-400',
  lime: 'bg-lime-500/12 text-lime-700 dark:text-lime-400',
  emerald: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
  teal: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
  sky: 'bg-sky-500/12 text-sky-700 dark:text-sky-400',
  blue: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
  indigo: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
  violet: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
  fuchsia: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400',
  rose: 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
}

// A thin top border in the accent, for cards that belong to it (needs `before:` content).
export const accentEdge: Record<Accent, string> = {
  primary: 'before:bg-primary',
  orange: 'before:bg-orange-500',
  amber: 'before:bg-amber-500',
  lime: 'before:bg-lime-500',
  emerald: 'before:bg-emerald-500',
  teal: 'before:bg-teal-500',
  sky: 'before:bg-sky-500',
  blue: 'before:bg-blue-500',
  indigo: 'before:bg-indigo-500',
  violet: 'before:bg-violet-500',
  fuchsia: 'before:bg-fuchsia-500',
  rose: 'before:bg-rose-500'
}

// Sparkline ink (currentColor).
export const accentInk: Record<Accent, string> = {
  primary: 'text-primary',
  orange: 'text-orange-500',
  amber: 'text-amber-500',
  lime: 'text-lime-500',
  emerald: 'text-emerald-500',
  teal: 'text-teal-500',
  sky: 'text-sky-500',
  blue: 'text-blue-500',
  indigo: 'text-indigo-500',
  violet: 'text-violet-500',
  fuchsia: 'text-fuchsia-500',
  rose: 'text-rose-500'
}

// A solid badge with white text, at a step that keeps 4.5:1.
export const accentBadge: Record<Accent, string> = {
  primary: 'bg-primary text-inverted',
  orange: 'bg-orange-700 text-white',
  amber: 'bg-amber-800 text-white',
  lime: 'bg-lime-800 text-white',
  emerald: 'bg-emerald-700 text-white',
  teal: 'bg-teal-700 text-white',
  sky: 'bg-sky-700 text-white',
  blue: 'bg-blue-600 text-white',
  indigo: 'bg-indigo-600 text-white',
  violet: 'bg-violet-600 text-white',
  fuchsia: 'bg-fuchsia-700 text-white',
  rose: 'bg-rose-600 text-white'
}
