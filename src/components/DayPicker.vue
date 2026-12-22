<script setup lang="ts">
import { computed } from 'vue'
import { parseDate, type DateValue } from '@internationalized/date'
import UCalendar from '@nuxt/ui/components/Calendar.vue'

// A calendar over plain days, YYYY-MM-DD, with no time or zone: whoever uses it decides
// what "today" is. Weeks start on Monday. A form shows the chosen day in words next to it.
// The language is the app's (UApp's `locale`).
defineProps<{ min?: string, max?: string }>()
const day = defineModel<string>({ required: true })
const value = computed({
  get: () => day.value ? parseDate(day.value) : undefined,
  set: (v: DateValue | undefined) => { if (v) day.value = v.toString().slice(0, 10) }
})
</script>

<template>
  <!-- The key moves it to the day's month when the day changes from outside. -->
  <UCalendar
    :key="day.slice(0, 7)" v-model="value"
    :min-value="min ? parseDate(min) : undefined" :max-value="max ? parseDate(max) : undefined"
    :week-starts-on="1" :year-controls="false" prevent-deselect
  />
</template>
