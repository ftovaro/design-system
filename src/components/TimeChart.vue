<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import uPlot from 'uplot'
import 'uplot/dist/uPlot.min.css'
import type { TimeSeries } from '../types'
import { useTheme } from '../composables/useTheme'
import { formatDate, formatDateTime, formatDay, formatFullDate, formatFullMonth, formatMonth, formatTime, formatterFor } from '../format'

// A time series chart on uPlot: 2 px lines, one y axis, recessive grid, a crosshair
// whose values show in the legend (the hover layer), colors from --chart-N.
const props = withDefaults(defineProps<{
  chart: TimeSeries
  // 1-based palette slot per series name; series without one take slots in order.
  slots?: Record<string, number>
  labels?: Record<string, string>
  height?: number
  // Percent charts can pin the top of the scale (e.g. 100 for disk).
  max?: number
  // The scale hugs the data instead of starting at 0, for values whose zero means
  // nothing (temperatures).
  fit?: boolean
}>(), { height: 240 })

// Byte axes step in powers of two (256 MiB, 512 MiB, 1 GiB…) so ticks read as round
// binary numbers instead of 954 MiB.
const binaryIncrs = [0, 1, 2, 3, 4].flatMap(k => [1, 2, 4, 8, 16, 32, 64, 128, 256, 512].map(m => m * 1024 ** k))

// Counts step in whole numbers: there is no half a session.
const countIncrs = [0, 1, 2, 3, 4, 5, 6].flatMap(k => [1, 2, 5].map(m => m * 10 ** k))

function yIncrs(unit: TimeSeries['unit']) {
  if (unit === 'bytes' || unit === 'bytes_per_second') return binaryIncrs
  return unit === 'count' ? countIncrs : undefined
}

const el = ref<HTMLDivElement>()
const plot = shallowRef<uPlot>()
const { isDark } = useTheme()

function color(slot: number): string {
  return getComputedStyle(el.value!).getPropertyValue(`--chart-${((slot - 1) % 8) + 1}`).trim()
}

function cssVar(name: string): string {
  return getComputedStyle(el.value!).getPropertyValue(name).trim()
}

function data(): uPlot.AlignedData {
  return [props.chart.timestamps, ...props.chart.series.map(s => s.values)] as uPlot.AlignedData
}

// Whole numbers around the data with some air, and never so tight that noise looks big.
function hug(min: number, max: number): [number, number] {
  if (min == null || max == null) return [0, 1]
  const pad = Math.max((max - min) * 0.15, (4 - (max - min)) / 2, 0)
  return [Math.floor(min - pad), Math.ceil(max + pad)]
}

function everyFew(u: uPlot, all: number[]): number[] {
  const step = Math.max(1, Math.ceil((all.length * 44) / Math.max(u.width - 100, 44)))
  return all.filter((_, i) => i % step === 0)
}

function build() {
  if (!el.value) return
  plot.value?.destroy()
  const fmt = formatterFor(props.chart.unit)
  const daily = props.chart.step >= 86400
  const monthly = props.chart.step >= 28 * 86400
  const tick = monthly ? formatMonth : daily ? formatDate : props.chart.range === '7d' ? formatDay : formatTime
  const axis = {
    stroke: cssVar('--chart-axis'),
    grid: { stroke: cssVar('--chart-grid'), width: 1 },
    ticks: { show: false },
    font: '12px "Geist Variable", system-ui, sans-serif'
  }
  const opts: uPlot.Options = {
    width: el.value.clientWidth,
    height: props.height,
    // Calendar charts label their last point, right on the edge: leave it room.
    padding: [8, daily || props.chart.range === 'day' ? 24 : 4, 0, 0],
    cursor: { drag: { x: false, y: false }, points: { size: 8, width: 2 } },
    legend: { live: true },
    scales: {
      x: { time: true },
      y: { range: (_u, min, max) => props.fit ? hug(min, max) : [0, props.max ?? (max > 0 ? max * 1.15 : 1)] }
    },
    axes: [
      // Months have no even step: one tick on each, or every few when it is narrow.
      { ...axis, ...(monthly && { splits: u => everyFew(u, props.chart.timestamps) }), values: (_u, splits) => splits.map(tick) },
      { ...axis, size: 72, incrs: yIncrs(props.chart.unit), values: (_u, splits) => splits.map(v => fmt(v)) }
    ],
    series: [
      { label: monthly ? 'Mes' : daily ? 'Día' : 'Hora', value: (_u, t) => (t == null ? '' : monthly ? formatFullMonth(t) : daily ? formatFullDate(t) : formatDateTime(t)) },
      ...props.chart.series.map((s, i) => {
        const stroke = color(props.slots?.[s.name] ?? i + 1)
        return {
          label: props.labels?.[s.name] ?? s.name,
          stroke,
          width: 2,
          // Calendar data can have gaps: a lone day between two has no line to show it.
          points: { show: daily || props.chart.range === 'day', size: 5, fill: stroke },
          spanGaps: false,
          value: (_u: uPlot, v: number | null) => (v == null ? '—' : fmt(v))
        }
      })
    ]
  }
  plot.value = new uPlot(opts, data(), el.value)
}

onMounted(build)
onBeforeUnmount(() => plot.value?.destroy())

// Same series: just swap the data. Different series (or a range/theme change): rebuild.
let shape = ''
watch(() => props.chart, (c) => {
  const next = c.range + c.series.map(s => s.name).join('|')
  if (plot.value && next === shape) plot.value.setData(data())
  else build()
  shape = next
}, { flush: 'post' })
watch(isDark, () => requestAnimationFrame(build))

useResizeObserver(el, (entries) => {
  const w = entries[0]?.contentRect.width
  if (plot.value && w && Math.abs(w - plot.value.width) > 1) plot.value.setSize({ width: w, height: props.height })
})
</script>

<template>
  <div ref="el" class="time-chart w-full" />
</template>
