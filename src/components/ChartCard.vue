<script setup lang="ts">
import UCard from '@nuxt/ui/components/Card.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UAlert from '@nuxt/ui/components/Alert.vue'
import USkeleton from '@nuxt/ui/components/Skeleton.vue'
import UTable from '@nuxt/ui/components/Table.vue'
import { computed, ref, useId } from 'vue'
import type { TimeSeries } from '../types'
import { formatterFor } from '../format'
import TimeChart from './TimeChart.vue'

// A chart in a card, with its title, a one-line text summary for screen readers, and a
// table view (current, min, average, max per series) as the alternative to the canvas.
const props = defineProps<{
  title: string
  description?: string
  chart?: TimeSeries
  error?: string
  slots?: Record<string, number>
  labels?: Record<string, string>
  max?: number
  fit?: boolean
}>()

const asTable = ref(false)
const titleId = useId()
const summaryId = useId()

const rows = computed(() => {
  if (!props.chart) return []
  const fmt = formatterFor(props.chart.unit)
  return props.chart.series.map((s) => {
    const vals = s.values.filter((v): v is number => v != null)
    const last = [...s.values].reverse().find(v => v != null)
    const show = (v: number | undefined | null) => (v == null ? '—' : fmt(v))
    return {
      serie: props.labels?.[s.name] ?? s.name,
      actual: show(last),
      minimo: show(vals.length ? Math.min(...vals) : null),
      promedio: show(vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null),
      maximo: show(vals.length ? Math.max(...vals) : null)
    }
  })
})

// Only live ranges have a "now"; the others end in their last day, month or hour.
const last = computed(() => {
  const step = props.chart?.step ?? 0
  if (step >= 28 * 86400) return 'Último mes'
  if (step >= 86400) return 'Último día'
  return props.chart?.range === 'day' ? 'Última hora' : 'Ahora'
})

const summary = computed(() =>
  rows.value.map(r => `${r.serie}: ${last.value.toLowerCase()} ${r.actual}, máximo ${r.maximo}`).join('; ')
)

const columns = computed(() => [
  { accessorKey: 'serie', header: 'Serie' },
  { accessorKey: 'actual', header: last.value },
  { accessorKey: 'minimo', header: 'Mínimo' },
  { accessorKey: 'promedio', header: 'Promedio' },
  { accessorKey: 'maximo', header: 'Máximo' }
])
</script>

<template>
  <UCard :aria-labelledby="titleId">
    <template #header>
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <h3 :id="titleId" class="font-semibold text-highlighted">{{ title }}</h3>
          <p v-if="description" class="text-sm text-muted">{{ description }}</p>
        </div>
        <UButton
          :icon="asTable ? 'i-lucide-chart-line' : 'i-lucide-table'"
          :aria-label="asTable ? `Ver ${title} como gráfico` : `Ver ${title} como tabla`"
          :aria-pressed="asTable"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :disabled="!chart"
          @click="asTable = !asTable"
        />
      </div>
    </template>

    <UAlert v-if="error" color="error" variant="subtle" icon="i-lucide-circle-x" :title="error" />
    <USkeleton v-else-if="!chart" class="h-60 w-full" />
    <template v-else>
      <p :id="summaryId" class="sr-only">{{ summary }}</p>
      <div v-if="asTable" role="region" tabindex="0" :aria-label="`${title}, tabla`" class="overflow-x-auto">
        <UTable :data="rows" :columns="columns" class="tabular" />
      </div>
      <figure v-else :aria-describedby="summaryId" class="m-0">
        <TimeChart :chart="chart" :slots="slots" :labels="labels" :max="max" :fit="fit" />
      </figure>
    </template>
  </UCard>
</template>
