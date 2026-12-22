<script setup lang="ts">
import UDashboardPanel from '@nuxt/ui/components/DashboardPanel.vue'
import UDashboardNavbar from '@nuxt/ui/components/DashboardNavbar.vue'
import UDashboardSidebarCollapse from '@nuxt/ui/components/DashboardSidebarCollapse.vue'
// The frame every page uses: a navbar with the page title (h1) and the sidebar toggle,
// then the scrolling body.
defineProps<{ id: string, title: string }>()
</script>

<template>
  <UDashboardPanel :id="id">
    <template #header>
      <!-- The navbar renders its title as the page's h1. -->
      <UDashboardNavbar :title="title" :ui="{ title: 'block text-lg' }">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <slot name="actions" />
        </template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <main class="flex flex-1 flex-col gap-6">
        <slot />
      </main>
    </template>
  </UDashboardPanel>
</template>
