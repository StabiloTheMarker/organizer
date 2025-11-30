<template>
  <DropdownMenu @update:open="onOpenChange">
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon">
        <BarChart3 class="h-5 w-5" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-80">
      <div class="p-3">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-semibold text-sm">Time Summary</h3>
          <Button variant="outline" size="sm" @click="exportCSV">
            <Download class="h-4 w-4 mr-1" />
            Export CSV
          </Button>
        </div>

        <div class="flex gap-1 mb-3">
          <Button
            v-for="tab in tabs"
            :key="tab.value"
            :variant="activeTab === tab.value ? 'default' : 'ghost'"
            size="sm"
            class="flex-1 text-xs"
            @click="activeTab = tab.value"
          >
            {{ tab.label }}
          </Button>
        </div>

        <div v-if="loading" class="flex justify-center py-4">
          <Loader2 class="h-5 w-5 animate-spin text-muted-foreground" />
        </div>

        <div v-else-if="activeTab === 'projects'" class="space-y-2 max-h-64 overflow-y-auto">
          <div
            v-for="project in projectSummary"
            :key="project.id || 'no-project'"
            class="flex items-center justify-between p-2 rounded-md bg-muted/50"
          >
            <div class="flex items-center gap-2">
              <div
                class="w-3 h-3 rounded-full"
                :style="{ backgroundColor: project.color || '#64748b' }"
              />
              <span class="text-sm truncate max-w-[160px]">{{ project.name || 'No Project' }}</span>
            </div>
            <span class="text-sm font-medium">{{ formatDuration(project.totalDuration) }}</span>
          </div>
          <div v-if="!projectSummary.length" class="text-center py-4 text-sm text-muted-foreground">
            No time entries yet
          </div>
        </div>

        <div v-else class="space-y-2 max-h-64 overflow-y-auto">
          <div
            v-for="day in daySummary"
            :key="day.date"
            class="flex items-center justify-between p-2 rounded-md bg-muted/50"
          >
            <span class="text-sm">{{ formatDate(day.date) }}</span>
            <span class="text-sm font-medium">{{ formatDuration(day.totalDuration) }}</span>
          </div>
          <div v-if="!daySummary.length" class="text-center py-4 text-sm text-muted-foreground">
            No time entries yet
          </div>
        </div>

        <Separator class="my-3" />

        <div class="flex justify-between items-center text-sm">
          <span class="text-muted-foreground">Total</span>
          <span class="font-semibold">{{ formatDuration(totalDuration) }}</span>
        </div>
      </div>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<script setup lang="ts">
import { BarChart3, Download, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'

interface TimeEntry {
  id: number
  taskId: number
  startTime: Date
  endTime: Date | null
  duration: number | null
  description: string | null
  taskTitle: string
  projectId: number | null
  projectName: string | null
  projectColor: string | null
}

const loading = ref(true)
const entries = ref<TimeEntry[]>([])
const activeTab = ref<'projects' | 'days'>('projects')

const tabs = [
  { label: 'By Project', value: 'projects' as const },
  { label: 'By Day', value: 'days' as const }
]

const TIMEZONE = 'Europe/Vienna'

function getDateInTimezone(date: Date): string {
  return date.toLocaleDateString('en-CA', { timeZone: TIMEZONE }) // en-CA gives YYYY-MM-DD format
}

function formatTimeInTimezone(date: Date): string {
  return date.toLocaleString('en-GB', { timeZone: TIMEZONE })
}

async function fetchEntries() {
  loading.value = true
  try {
    const data = await $fetch<TimeEntry[]>('/api/time-entries')
    entries.value = data
  } finally {
    loading.value = false
  }
}

const projectSummary = computed(() => {
  const byProject = new Map<number | null, { name: string | null; color: string | null; totalDuration: number }>()

  for (const entry of entries.value) {
    const duration = entry.duration || calculateDuration(entry.startTime, entry.endTime)
    const existing = byProject.get(entry.projectId)

    if (existing) {
      existing.totalDuration += duration
    } else {
      byProject.set(entry.projectId, {
        name: entry.projectName,
        color: entry.projectColor,
        totalDuration: duration
      })
    }
  }

  return Array.from(byProject.entries())
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.totalDuration - a.totalDuration)
})

const daySummary = computed(() => {
  const byDay = new Map<string, number>()

  for (const entry of entries.value) {
    const date = getDateInTimezone(new Date(entry.startTime))
    const duration = entry.duration || calculateDuration(entry.startTime, entry.endTime)
    byDay.set(date, (byDay.get(date) || 0) + duration)
  }

  return Array.from(byDay.entries())
    .map(([date, totalDuration]) => ({ date, totalDuration }))
    .sort((a, b) => b.date.localeCompare(a.date))
})

const totalDuration = computed(() => {
  return entries.value.reduce((sum, entry) => {
    return sum + (entry.duration || calculateDuration(entry.startTime, entry.endTime))
  }, 0)
})

function calculateDuration(start: Date, end: Date | null): number {
  if (!end) return 0
  return Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000)
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

function formatDate(dateStr: string): string {
  const today = getDateInTimezone(new Date())
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = getDateInTimezone(yesterday)

  if (dateStr === today) {
    return 'Today'
  }
  if (dateStr === yesterdayStr) {
    return 'Yesterday'
  }

  const date = new Date(dateStr + 'T12:00:00') // Add noon time to avoid timezone edge issues
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: TIMEZONE })
}

function exportCSV() {
  const headers = ['Date', 'Project', 'Task', 'Description', 'Start Time', 'End Time', 'Duration (minutes)']
  const rows = entries.value.map(entry => {
    const duration = entry.duration || calculateDuration(entry.startTime, entry.endTime)
    const startDate = new Date(entry.startTime)
    const endDate = entry.endTime ? new Date(entry.endTime) : null
    return [
      getDateInTimezone(startDate),
      entry.projectName || 'No Project',
      entry.taskTitle,
      entry.description || '',
      formatTimeInTimezone(startDate),
      endDate ? formatTimeInTimezone(endDate) : '',
      Math.round(duration / 60).toString()
    ]
  })

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `time-entries-${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

function onOpenChange(open: boolean) {
  if (open) {
    fetchEntries()
  }
}

onMounted(() => {
  fetchEntries()
})
</script>
