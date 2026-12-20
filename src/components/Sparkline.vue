<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useElementSize } from '@vueuse/core'
import { accentBadge, accentInk, type Accent } from '../accents'
import { formatTime } from '../format'

// A small area chart drawn behind a stat tile: smooth line, gradient fill with a dotted
// texture, and on hover a pill marking the point with its value. Decorative for
// assistive tech (aria-hidden): the same series is on the page as a full chart with a
// table view.
const props = withDefaults(defineProps<{
  timestamps: number[]
  values: (number | null)[]
  format: (v: number) => string
  // How the hovered point says when it was: the time, unless the series is daily.
  formatWhen?: (unix: number) => string
  accent?: Accent
  // Fixed bottom/top of the scale; by default it hugs the data.
  min?: number
  max?: number
}>(), { accent: 'primary', formatWhen: formatTime })

const el = ref<HTMLDivElement>()
const { width, height } = useElementSize(el)
const id = useId()
const hover = ref<number | null>(null)

// The curve spans the tile: its maximum just under the top edge, its minimum on the
// bottom edge.
const top = 12
const bottom = 1

// Averaged into at most this many buckets: a tile shows the shape, not every scrape.
const buckets = 40

const series = computed(() => {
  const n = props.values.length
  if (n <= buckets) return { values: props.values, timestamps: props.timestamps }
  const values: (number | null)[] = []
  const timestamps: number[] = []
  for (let b = 0; b < buckets; b++) {
    const from = Math.floor((b * n) / buckets)
    const to = Math.floor(((b + 1) * n) / buckets)
    const known = props.values.slice(from, to).filter((v): v is number => v != null)
    values.push(known.length ? known.reduce((a, c) => a + c, 0) / known.length : null)
    timestamps.push(props.timestamps[to - 1]!)
  }
  return { values, timestamps }
})

const points = computed(() => {
  const pts: { x: number, y: number, v: number, t: number }[] = []
  const vals = series.value.values
  const known = vals.filter((v): v is number => v != null)
  if (known.length < 2 || !width.value || !height.value) return pts
  let lo = props.min ?? Math.min(...known)
  let hi = props.max ?? Math.max(...known)
  if (hi - lo < 1e-9) {
    lo -= 1
    hi += 1
  }
  const h = height.value - top - bottom
  // Span only where there is data, so a range longer than the history still fills the tile.
  const first = vals.findIndex(v => v != null)
  const last = vals.length - 1 - [...vals].reverse().findIndex(v => v != null)
  vals.forEach((v, i) => {
    if (v == null) return
    pts.push({
      x: ((i - first) / Math.max(last - first, 1)) * width.value,
      y: top + (1 - (v - lo) / (hi - lo)) * h,
      v,
      t: series.value.timestamps[i]!
    })
  })
  return pts
})

// Monotone cubic interpolation (Fritsch–Carlson): smooth, never overshoots the data.
const line = computed(() => {
  const p = points.value
  if (p.length < 2) return ''
  const n = p.length
  const dx = (i: number) => p[i + 1]!.x - p[i]!.x
  const slope = (i: number) => (p[i + 1]!.y - p[i]!.y) / dx(i)
  const m: number[] = new Array(n)
  m[0] = slope(0)
  m[n - 1] = slope(n - 2)
  for (let i = 1; i < n - 1; i++) {
    const a = slope(i - 1)
    const b = slope(i)
    m[i] = a * b <= 0 ? 0 : (3 * (dx(i - 1) + dx(i))) / ((2 * dx(i) + dx(i - 1)) / a + (dx(i) + 2 * dx(i - 1)) / b)
  }
  let d = `M${p[0]!.x},${p[0]!.y}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx(i) / 3
    d += ` C${p[i]!.x + h},${p[i]!.y + h * m[i]!} ${p[i + 1]!.x - h},${p[i + 1]!.y - h * m[i + 1]!} ${p[i + 1]!.x},${p[i + 1]!.y}`
  }
  return d
})

const area = computed(() => {
  const p = points.value
  return p.length < 2 ? '' : `${line.value} L${p[p.length - 1]!.x},${height.value} L${p[0]!.x},${height.value} Z`
})

const active = computed(() => (hover.value == null ? null : points.value[hover.value] ?? null))

function onMove(e: PointerEvent) {
  const p = points.value
  if (!p.length || !el.value) return
  const x = e.clientX - el.value.getBoundingClientRect().left
  let best = 0
  for (let i = 1; i < p.length; i++) if (Math.abs(p[i]!.x - x) < Math.abs(p[best]!.x - x)) best = i
  hover.value = best
}

// Keep the value badge inside the card: beside the point horizontally, and under it
// when the point is too close to the top edge.
const below = computed(() => (active.value?.y ?? 99) < 40)
const badge = ref<HTMLDivElement>()
const badgeLeft = computed(() => {
  if (!active.value) return 0
  const half = (badge.value?.offsetWidth ?? 96) / 2 + 6
  return Math.min(Math.max(active.value.x, half), width.value - half)
})
</script>

<template>
  <div
    ref="el"
    class="sparkline relative size-full"
    :class="accentInk[accent]"
    aria-hidden="true"
    @pointermove="onMove"
    @pointerleave="hover = null"
  >
    <svg v-if="points.length" :width="width" :height="height" class="absolute inset-0 overflow-visible">
      <defs>
        <linearGradient :id="`${id}-fill`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.14" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0" />
        </linearGradient>
        <pattern :id="`${id}-dots`" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.9" fill="currentColor" fill-opacity="0.25" />
        </pattern>
        <linearGradient :id="`${id}-fade`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="white" stop-opacity="1" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </linearGradient>
        <mask :id="`${id}-mask`">
          <rect :width="width" :height="height" :fill="`url(#${id}-fade)`" />
        </mask>
        <linearGradient :id="`${id}-pill`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.35" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0.08" />
        </linearGradient>
      </defs>
      <path :d="area" :fill="`url(#${id}-fill)`" />
      <path :d="area" :fill="`url(#${id}-dots)`" :mask="`url(#${id}-mask)`" />
      <path :d="line" fill="none" stroke="currentColor" :stroke-opacity="active ? 1 : 0.7" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      <g v-if="active">
        <rect :x="active.x - 7" :y="active.y - 7" width="14" :height="Math.max(height - active.y + 7, 14)" rx="7" :fill="`url(#${id}-pill)`" />
        <circle :cx="active.x" :cy="active.y" r="3.5" class="fill-(--ui-bg)" stroke="currentColor" stroke-width="2" />
      </g>
    </svg>
    <div
      v-if="active"
      ref="badge"
      class="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm tabular"
      :class="[accentBadge[accent], below ? 'translate-y-0' : '-translate-y-full']"
      :style="{ left: `${badgeLeft}px`, top: `${below ? active.y + 10 : active.y - 10}px` }"
    >
      {{ format(active.v) }} <span class="font-normal opacity-90">· {{ formatWhen(active.t) }}</span>
    </div>
  </div>
</template>
