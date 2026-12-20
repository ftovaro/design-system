<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { accentChip, type Accent } from '../accents'

withDefaults(defineProps<{ icon: string, accent?: Accent, size?: 'sm' | 'md' | 'lg' }>(), {
  accent: 'primary',
  size: 'md'
})

const sizes = { sm: 'size-8 [&>*]:size-4', md: 'size-10 [&>*]:size-5', lg: 'size-12 [&>*]:size-6' }
</script>

<template>
  <span class="inline-grid place-items-center rounded-lg shrink-0" :class="[accentChip[accent], sizes[size]]" aria-hidden="true">
    <UIcon :name="icon" />
  </span>
</template>
