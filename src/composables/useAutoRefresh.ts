import { onScopeDispose, watch } from 'vue'
import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'

// Runs `refresh` now and every `ms`, paused while the tab is hidden and run again as
// soon as it is visible, so a dashboard left open in the background costs nothing.
export function useAutoRefresh(refresh: () => unknown, ms: number) {
  const visibility = useDocumentVisibility()
  const { pause, resume } = useIntervalFn(refresh, ms, { immediate: false })

  watch(visibility, (v) => {
    if (v === 'visible') {
      refresh()
      resume()
    } else {
      pause()
    }
  }, { immediate: true })

  onScopeDispose(pause)
}
