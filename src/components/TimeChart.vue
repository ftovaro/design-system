<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import uPlot from 'uplot'
import 'uplot/dist/uPlot.min.css'
import type { TimeSeries } from '../types'
import { useTheme } from '../composables/useTheme'
import { formatDateTime, formatDay, formatTime, formatterFor } from '../format'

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
}>(), { height: 240 })

// Byte axes step in powers of two (256 MiB, 512 MiB, 1 GiB…) so ticks read as round
// binary numbers instead of 954 MiB.
const binaryIncrs = [0, 1, 2, 3, 4].flatMap(k => [1, 2, 4, 8, 16, 32, 64, 128, 256, 512].map(m => m * 1024 ** k))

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

function build() {
  if (!el.value) return
  plot.value?.destroy()
  const fmt = formatterFor(props.chart.unit)
  const long = props.chart.range === '7d'
  const axis = {
    stroke: cssVar('--chart-axis'),
    grid: { stroke: cssVar('--chart-grid'), width: 1 },
    ticks: { show: false },
    font: '12px "Geist Variable", system-ui, sans-serif'
  }
  const opts: uPlot.Options = {
    width: el.value.clientWidth,
    height: props.height,
    padding: [8, 4, 0, 0],
    cursor: { drag: { x: false, y: false }, points: { size: 8, width: 2 } },
    legend: { live: true },
    scales: {
      x: { time: true },
      y: { range: (_u, _min, max) => [0, props.max ?? (max > 0 ? max * 1.15 : 1)] }
    },
    axes: [
      { ...axis, values: (_u, splits) => splits.map(t => (long ? formatDay(t) : formatTime(t))) },
      { ...axis, size: 72, incrs: props.chart.unit === 'percent' ? undefined : binaryIncrs, values: (_u, splits) => splits.map(v => fmt(v)) }
    ],
    series: [
      { label: 'Hora', value: (_u, t) => (t == null ? '' : formatDateTime(t)) },
      ...props.chart.series.map((s, i) => {
        const stroke = color(props.slots?.[s.name] ?? i + 1)
        return {
          label: props.labels?.[s.name] ?? s.name,
          stroke,
          width: 2,
          points: { show: false, fill: stroke },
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
