<script setup lang="ts">
import UCard from '@nuxt/ui/components/Card.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import ULink from '@nuxt/ui/components/Link.vue'
import type { LinkProps } from '@nuxt/ui'
import type { Accent } from '../accents'
import AccentIcon from './AccentIcon.vue'
import Sparkline from './Sparkline.vue'

// A headline number with its label, an optional detail line, an optional trend, and an
// optional sparkline filling the whole tile behind the text (its minimum at the bottom
// edge, its maximum near the top). Over the sparkline's tint, secondary text uses the
// darker "toned" ink so it keeps 4.5:1. `trend` is text, never color alone: the icon and
// the words carry the meaning, the color only reinforces it (700 steps on light and
// 400 on dark, for 4.5:1 text contrast; the 500 semantic colors fall short as text).
// The `value` slot replaces `value` for one that isn't a single string (an amount in two
// currencies); it sits inside the headline line and inherits its size.
defineProps<{
  label: string
  value?: string
  unit?: string
  icon?: string
  accent?: Accent
  hint?: string
  // Makes the whole tile a link to this route (named by its label).
  to?: LinkProps['to']
  // md: a smaller headline, for long values (amounts of money) in narrow tiles.
  size?: 'md' | 'lg'
  trend?: { direction: 'up' | 'down' | 'flat', text: string, good?: boolean }
  spark?: {
    timestamps: number[]
    values: (number | null)[]
    format: (v: number) => string
    formatWhen?: (unix: number) => string
    min?: number
    max?: number
  }
}>()
</script>

<template>
  <UCard class="relative isolate" :class="[spark && 'stat-tile--spark', to && 'transition hover:ring-accented']">
    <div v-if="spark" class="absolute inset-0 -z-10">
      <Sparkline v-bind="spark" :accent="accent" />
    </div>
    <div class="flex items-start justify-between gap-3" :class="spark && 'pointer-events-none'">
      <div class="min-w-0 space-y-1">
        <p class="text-sm font-medium" :class="spark ? 'text-toned' : 'text-muted'">
          <ULink v-if="to" :to="to" class="pointer-events-auto rounded-sm after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary hover:text-highlighted">{{ label }}</ULink>
          <template v-else>{{ label }}</template>
        </p>
        <p class="font-semibold tracking-tight text-highlighted tabular" :class="size === 'md' ? 'text-xl sm:text-2xl' : 'text-3xl'">
          <slot name="value">{{ value }}</slot><span v-if="unit" class="ms-1 text-base font-medium" :class="spark ? 'text-toned' : 'text-muted'">{{ unit }}</span>
        </p>
      </div>
      <AccentIcon v-if="icon" :icon="icon" :accent="accent" />
    </div>
    <p v-if="hint" class="pointer-events-none mt-3 text-sm" :class="spark ? 'text-toned' : 'text-muted'">{{ hint }}</p>
    <p v-if="trend" class="pointer-events-none mt-1.5 flex items-center gap-1.5 text-sm font-medium"
       :class="trend.good === undefined ? 'text-muted' : trend.good ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'">
      <UIcon :name="trend.direction === 'up' ? 'i-lucide-trending-up' : trend.direction === 'down' ? 'i-lucide-trending-down' : 'i-lucide-minus'" class="size-4" aria-hidden="true" />
      {{ trend.text }}
    </p>
  </UCard>
</template>
