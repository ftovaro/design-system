// @ftovaro/design-system: the look and the shared pieces of ftovaro's dashboards,
// built on Nuxt UI. Styles come from theme.css; Nuxt UI's config from ./ui.

export { default as AccentIcon } from './components/AccentIcon.vue'
export { default as ChartCard } from './components/ChartCard.vue'
export { default as DayPicker } from './components/DayPicker.vue'
export { default as LoadState } from './components/LoadState.vue'
export { default as PagePanel } from './components/PagePanel.vue'
export { default as Sparkline } from './components/Sparkline.vue'
export { default as StatTile } from './components/StatTile.vue'
export { default as ThemeToggle } from './components/ThemeToggle.vue'
export { default as TimeChart } from './components/TimeChart.vue'

export { useAutoRefresh } from './composables/useAutoRefresh'
export { useTheme, themeKey, type Theme } from './composables/useTheme'

export * from './accents'
export * from './format'
export type * from './types'
export { ui } from './ui.js'
export { icons } from './icons.js'
