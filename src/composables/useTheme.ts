import { computed, inject, watchEffect, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import { useDark, useStorage } from '@vueuse/core'

// Light/dark switch with two visible states: following the system, and the opposite of
// it (Modern Web Guidance's two-state toggle). Toggling back to what the system shows
// clears the override instead of pinning it (useDark stores 'auto' then), so the page
// keeps following the system afterwards. The stored value is mirrored into
// <meta name="color-scheme"> for native UI. The page's own inline script applies the
// stored theme before first paint (see README).
//
// An app whose framework owns the color mode (Nuxt's useColorMode) supplies its own
// theme with provideTheme (or app.provide(themeKey, ...)); then useTheme and ThemeToggle
// use it and this file's VueUse state is never created.
export interface Theme {
  isDark: ComputedRef<boolean>
  followsSystem: ComputedRef<boolean>
  toggle: () => void
}

export const themeKey: InjectionKey<Theme> = Symbol('theme')

// Created on first use, in the browser only, and shared by every caller.
let state: { stored: Ref<'auto' | 'light' | 'dark'>, isDark: Ref<boolean> } | undefined

function shared() {
  if (!state) {
    state = {
      stored: useStorage<'auto' | 'light' | 'dark'>('vueuse-color-scheme', 'auto'),
      isDark: useDark()
    }
    const { stored } = state
    watchEffect(() => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
      if (meta) meta.content = stored.value === 'auto' ? 'light dark' : stored.value
    })
  }
  return state
}

export function useTheme(): Theme {
  const provided = inject(themeKey, null)
  if (provided) return provided
  const { stored, isDark } = shared()
  return {
    isDark: computed(() => isDark.value),
    followsSystem: computed(() => stored.value === 'auto'),
    toggle: () => {
      isDark.value = !isDark.value
    }
  }
}
