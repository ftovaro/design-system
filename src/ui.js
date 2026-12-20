// Nuxt UI app config: semantic colors and the component theme every app shares.
//   Vue + Vite:  ui({ ui })                         in vite.config.ts (@nuxt/ui/vite)
//   Nuxt:        export default defineAppConfig({ ui })  in app.config.ts
// The neutral is "ink" (theme.css). An app may override `colors.primary` only.
// Plain JavaScript: vite.config / nuxt.config load it in Node, which won't run
// TypeScript from node_modules.

export const ui = {
  // Semantic colors; the neutral is our own indigo-tinted "ink" (theme.css).
  colors: {
    primary: 'violet',
    secondary: 'cyan',
    info: 'sky',
    success: 'emerald',
    warning: 'amber',
    error: 'rose',
    neutral: 'ink'
  },
  // Global component theme: every page gets these, none restyles them one by one.
  card: {
    slots: {
      root: 'rounded-xl shadow-xs shadow-ink-950/5 dark:shadow-none',
      header: 'px-5 py-4 sm:px-5',
      body: 'px-5 py-4 sm:p-5',
      footer: 'px-5 py-3 sm:px-5'
    }
  },
  button: {
    slots: { base: 'font-medium' }
  },
  badge: {
    slots: { base: 'font-medium' },
    defaultVariants: { variant: 'subtle' }
  },
  dashboardPanel: {
    slots: { body: 'p-4 sm:p-6 gap-6' }
  },
  navigationMenu: {
    slots: { link: 'font-medium' }
  }
}

export default ui
