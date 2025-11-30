<template>
  <div class="flex items-center gap-2">
    <template v-if="activeTimer">
      <div class="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-lg border border-indigo-200">
        <span class="text-xs text-gray-600 truncate max-w-32">{{ activeTimer.task?.title }}</span>
        <span class="font-mono text-sm text-indigo-600 font-medium">{{ formatTime(elapsed) }}</span>
        <Button variant="destructive" size="sm" class="h-6 px-2" @click="handleStop">
          <Square class="h-3 w-3" />
        </Button>
      </div>
    </template>
    <template v-else>
      <div class="text-xs text-gray-500">No timer running</div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Square } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'

const { activeTimer, elapsed, fetchActiveTimer, stopTimer, formatTime } = useTimer()

onMounted(() => {
  fetchActiveTimer()
})

async function handleStop() {
  await stopTimer()
}
</script>
