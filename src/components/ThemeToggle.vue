<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UTooltip from '@nuxt/ui/components/Tooltip.vue'
import { computed } from 'vue'
import { useTheme } from '../composables/useTheme'

const { isDark, followsSystem, toggle } = useTheme()

const label = computed(() => (isDark.value ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'))
const hint = computed(() => (followsSystem.value ? 'Sigue el tema del sistema' : 'Tema elegido a mano'))
</script>

<template>
  <UTooltip :text="hint">
    <UButton
      :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'"
      :aria-label="label"
      color="neutral"
      variant="ghost"
      square
      @click="toggle"
    />
  </UTooltip>
</template>
