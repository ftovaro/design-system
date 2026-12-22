# @ftovaro/design-system

The shared look of ftovaro's dashboards (the control center, Expenses Hub): design tokens, the Nuxt UI theme, and the components built on Nuxt UI. Vue 3 + Nuxt UI v4 + Tailwind CSS v4. UI text is Spanish (Colombia); code and docs are English.

## What's in it

- **`theme.css`**: Geist and Geist Mono (self-hosted); the **ink** neutral (OKLCH, a hint of indigo); semantic colors with light-mode steps darkened so colored text reaches 4.5:1; a page canvas one step behind the cards; chart series `--chart-1…8` (the dataviz reference palette, validated on white and on ink-900), which Nuxt UI's `UChart` uses too; uPlot legend styles; the halo for text over a stat tile's sparkline.
- **`ui`** (`@ftovaro/design-system/ui`): Nuxt UI's app config: semantic colors (primary violet, secondary cyan, info sky, success emerald, warning amber, error rose, neutral ink) and the component theme (card, button, badge, dashboard panel, navigation menu).
- **Components**: `StatTile` (headline number or a `value` slot, hint, trend in words, optional sparkline behind the text, optional link), `Sparkline`, `TimeChart` (uPlot: 2 px lines, live legend as the hover readout; a `step` of a day or more switches it to dates, 28 days or more to months; `fit` makes the scale hug the data instead of starting at 0), `ChartCard` (chart with a table view and a screen-reader summary), `AccentIcon`, `ThemeToggle`, `PagePanel` (dashboard panel with the page's `h1` and a `main` landmark), `DayPicker` (calendar over plain `YYYY-MM-DD` days, with `min` and `max`), `LoadState` (placeholders while a page loads, or the problem with a retry button).
- **Composables**: `useTheme` (system / opposite-of-system toggle; an app can supply its own with `themeKey`), `useAutoRefresh` (interval paused while the tab is hidden).
- **Helpers**: `accents` (identity colors as whole Tailwind classes), `format` (es-CO numbers, bytes, durations, times; formatter per unit), `types` (`TimeSeries`).

## Use it

```sh
pnpm add github:ftovaro/design-system#v0.5.0
```

CSS entry:

```css
@import "tailwindcss";
@import "@nuxt/ui";
@import "@ftovaro/design-system/theme.css";
```

**Vue + Vite**: `ui({ ui, icon: { clientBundle: { icons } } })` with `import { ui } from '@ftovaro/design-system/ui'` and `import { icons } from '@ftovaro/design-system/icons'` in `vite.config.ts` (the components' icons, embedded in the build), and add the no-flash script below to `index.html` right after `<meta name="color-scheme" content="light dark">`.

**Nuxt**: `export default defineAppConfig({ ui })` in `app.config.ts`, `build.transpile: ['@ftovaro/design-system']` and `icon: { clientBundle: { icons } }` in `nuxt.config.ts` (the package ships `.vue` and `.ts` sources). Nuxt owns the color mode there, so give `ThemeToggle` a theme built on Nuxt's `useColorMode` instead of the no-flash script below:

```ts
// app/plugins/theme.client.ts
import { themeKey } from '@ftovaro/design-system'

export default defineNuxtPlugin(({ vueApp }) => {
  const mode = useColorMode()
  const isDark = computed(() => mode.value === 'dark')
  vueApp.provide(themeKey, {
    isDark,
    followsSystem: computed(() => mode.preference === 'system'),
    // The opposite of what shows; back to the system when that is what the system shows.
    toggle: () => {
      const target = isDark.value ? 'light' : 'dark'
      const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      mode.preference = target === system ? 'system' : target
    },
  })
})
```

Components and helpers:

```ts
import { StatTile, ChartCard, useAutoRefresh, formatBytes, type TimeSeries } from '@ftovaro/design-system'
```

No-flash script (theme stored by `useTheme` under VueUse's key):

```html
<script>
  try {
    var s = localStorage.getItem('vueuse-color-scheme') || 'auto'
    var dark = s === 'dark' || (s === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name="color-scheme"]').content = s === 'auto' ? 'light dark' : s
  } catch (e) {}
</script>
```

Under a nonce-based CSP, give it the page's nonce (Vite's `html.cspNonce` does).

## Rules

- Nuxt UI is the component library. Components here compose Nuxt UI pieces (imported explicitly from `@nuxt/ui/components/*.vue`, since component auto-registration skips `node_modules`); they never re-implement buttons, inputs or overlays.
- Color: semantic colors for state, always with an icon or words; accents for identity only; charts use `--chart-N` in order, color following the entity. Don't use `text-dimmed` for content. Check 4.5:1 in light and dark for any new text color.
- Every change follows [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance); charts follow the dataviz method (validate palettes against the real surfaces).
- Versioned with git tags (`vX.Y.Z`); apps pin a tag. Breaking changes bump the minor while below 1.0.

## Develop

```sh
nvm use && npx pnpm@10 install && npx pnpm@10 typecheck
```

Try changes in an app with `pnpm add link:../design-system`, then tag a release and pin it.
