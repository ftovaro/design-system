<script setup lang="ts">
import UDashboardPanel from '@nuxt/ui/components/DashboardPanel.vue'
import UDashboardNavbar from '@nuxt/ui/components/DashboardNavbar.vue'
import UDashboardSidebarCollapse from '@nuxt/ui/components/DashboardSidebarCollapse.vue'
// The frame every page uses: a navbar with the page title (h1) and the sidebar toggle,
// then the scrolling body.
defineProps<{ id: string, title: string }>()
</script>

<template>
  <!-- The scrolling body contains its absolute children: a screen-reader-only text far down
       would otherwise stretch the app's fixed frame, and scrollIntoView would move it. -->
  <UDashboardPanel :id="id" :ui="{ body: 'relative' }">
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
