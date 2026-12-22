<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import USkeleton from '@nuxt/ui/components/Skeleton.vue'

// What a page shows instead of its data: placeholders while it loads, or the problem and a
// button to try again.
withDefaults(defineProps<{ problem?: string, rows?: number }>(), { rows: 4 })
defineEmits<{ retry: [] }>()
</script>

<template>
  <UAlert
    v-if="problem" color="error" variant="subtle" icon="i-lucide-circle-x" :title="problem" role="alert"
    :actions="[{ label: 'Reintentar', onClick: () => $emit('retry') }]"
  />
  <div v-else class="space-y-3" role="status">
    <span class="sr-only">Cargando</span>
    <USkeleton v-for="i in rows" :key="i" class="h-16 w-full" />
  </div>
</template>
