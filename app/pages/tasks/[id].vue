<template>
  <div v-if="task">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" size="icon" @click="$router.back()">
        <ArrowLeft class="h-4 w-4" />
      </Button>
      <div class="flex-1">
        <div class="flex items-center gap-3">
          <h1 class="text-2xl font-bold text-gray-900">{{ task.title }}</h1>
          <Badge :variant="statusVariant">
            {{ task.status.replace('_', ' ') }}
          </Badge>
          <Badge :variant="priorityVariant">
            {{ task.priority }}
          </Badge>
        </div>
        <div class="flex items-center gap-3 mt-1">
          <span
            v-if="task.project"
            class="text-sm px-2 py-0.5 rounded"
            :style="{ backgroundColor: task.project.color + '20', color: task.project.color }"
          >
            {{ task.project.name }}
          </span>
          <span v-if="task.dueDate" class="text-sm text-gray-500 flex items-center gap-1">
            <Calendar class="w-4 h-4" />
            Due {{ formatDate(task.dueDate) }}
          </span>
        </div>
      </div>
      <Button variant="ghost" size="icon" @click="editModalOpen = true">
        <Pencil class="h-4 w-4" />
      </Button>
    </div>

    <p v-if="task.description" class="text-gray-600 mb-6">{{ task.description }}</p>

    <Tabs default-value="time" class="w-full">
      <TabsList>
        <TabsTrigger value="time" class="flex items-center gap-2">
          <Clock class="h-4 w-4" />
          Time
        </TabsTrigger>
        <TabsTrigger value="notes" class="flex items-center gap-2">
          <FileText class="h-4 w-4" />
          Notes
        </TabsTrigger>
        <TabsTrigger value="attachments" class="flex items-center gap-2">
          <Paperclip class="h-4 w-4" />
          Attachments
        </TabsTrigger>
      </TabsList>

      <TabsContent value="time" class="pt-4">
        <div class="flex flex-wrap items-center gap-3 mb-4">
          <h3 class="font-medium text-gray-900">Time Tracking</h3>
          <div class="flex items-center gap-2 text-sm">
            <span class="text-gray-500">From:</span>
            <DateTimePicker v-model="filterFrom" placeholder="Start date & time" />
            <span class="text-gray-500">To:</span>
            <DateTimePicker v-model="filterTo" placeholder="End date & time" />
            <Button v-if="hasFilters" variant="ghost" size="sm" @click="clearFilters">
              Clear
            </Button>
          </div>
          <div class="flex-1" />
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">Total: {{ filteredTotalTime }}</span>
            <template v-if="activeTimer?.taskId === task.id">
              <span class="font-mono text-indigo-600">{{ formatTime(elapsed) }}</span>
              <Button variant="destructive" size="sm" @click="handleStopTimer">
                <Square class="h-4 w-4 mr-1" />
                Stop
              </Button>
            </template>
            <Button v-else size="sm" @click="handleStartTimer">
              <Play class="h-4 w-4 mr-1" />
              Start Timer
            </Button>
          </div>
        </div>

        <div class="space-y-2">
          <div
            v-for="entry in filteredTimeEntries"
            :key="entry.id"
            class="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg"
          >
            <div class="flex-1">
              <div class="flex items-center gap-2 text-sm text-gray-900">
                <span>{{ formatTimeOnly(entry.startTime) }}</span>
                <span class="text-gray-400">→</span>
                <span>{{ entry.endTime ? formatTimeOnly(entry.endTime) : 'Running...' }}</span>
                <span class="text-gray-400 text-xs">{{ formatDateOnly(entry.startTime) }}</span>
              </div>
              <div v-if="entry.description" class="text-xs text-gray-500 mt-1">{{ entry.description }}</div>
            </div>
            <div class="flex items-center gap-3">
              <span class="font-mono text-sm text-gray-600">
                {{ entry.duration ? formatTime(entry.duration) : 'Running...' }}
              </span>
              <Button variant="ghost" size="icon" class="h-8 w-8" @click="openTimeEntryEditor(entry)">
                <Pencil class="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" class="h-8 w-8" @click="deleteTimeEntry(entry.id)">
                <Trash2 class="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p v-if="!filteredTimeEntries.length" class="text-sm text-gray-500 text-center py-4">
            {{ hasFilters ? 'No time entries for this period' : 'No time entries yet' }}
          </p>
        </div>

        <Card class="mt-4">
          <CardContent class="p-4">
            <h4 class="text-sm font-medium text-gray-900 mb-3">Add Manual Entry</h4>
            <div class="flex flex-wrap items-end gap-3">
              <div>
                <Label class="text-xs text-gray-500">Start</Label>
                <DateTimePicker v-model="manualStart" placeholder="Start" class="mt-1" />
              </div>
              <div>
                <Label class="text-xs text-gray-500">End</Label>
                <DateTimePicker v-model="manualEnd" placeholder="End" class="mt-1" />
              </div>
              <div class="flex-1">
                <Label class="text-xs text-gray-500">Description</Label>
                <Input v-model="manualDescription" placeholder="Optional" class="mt-1 h-8" />
              </div>
              <Button size="sm" @click="addManualEntry">Add</Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="notes" class="pt-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-medium text-gray-900">Notes</h3>
          <Button size="sm" @click="openNoteEditor()">
            <Plus class="h-4 w-4 mr-1" />
            Add Note
          </Button>
        </div>

        <div class="space-y-3">
          <Card v-for="note in task.notes" :key="note.id">
            <CardContent class="p-4">
              <div class="flex items-start justify-between gap-3">
                <div class="flex-1 prose prose-sm max-w-none">
                  <div v-html="renderMarkdown(note.content)" />
                </div>
                <div class="flex items-center gap-1">
                  <Button variant="ghost" size="icon" class="h-8 w-8" @click="openNoteEditor(note)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" class="h-8 w-8" @click="deleteNote(note.id)">
                    <Trash2 class="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div class="text-xs text-gray-500 mt-2">
                {{ formatDateTime(note.createdAt) }}
              </div>
            </CardContent>
          </Card>
          <p v-if="!task.notes.length" class="text-sm text-gray-500 text-center py-4">
            No notes yet
          </p>
        </div>
      </TabsContent>

      <TabsContent value="attachments" class="pt-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-medium text-gray-900">Attachments</h3>
        </div>

        <div
          class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4 hover:border-gray-400 transition-colors"
          @dragover.prevent="dragover = true"
          @dragleave="dragover = false"
          @drop.prevent="handleDrop"
          :class="{ 'border-indigo-500 bg-indigo-50': dragover }"
        >
          <CloudUpload class="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p class="text-sm text-gray-500 mb-2">Drag & drop files here or</p>
          <input type="file" ref="fileInput" class="hidden" multiple @change="handleFileSelect" />
          <Button variant="outline" size="sm" @click="fileInput?.click()">Browse Files</Button>
        </div>

        <div class="space-y-2">
          <div
            v-for="attachment in task.attachments"
            :key="attachment.id"
            class="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg"
          >
            <div class="flex items-center gap-3">
              <component :is="getFileIcon(attachment.mimetype)" class="h-5 w-5 text-gray-400" />
              <div>
                <div class="text-sm text-gray-900">{{ attachment.filename }}</div>
                <div class="text-xs text-gray-500">{{ formatFileSize(attachment.size) }}</div>
              </div>
            </div>
            <div class="flex items-center gap-1">
              <Button variant="ghost" size="icon" class="h-8 w-8" @click="downloadAttachment(attachment)">
                <Download class="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" class="h-8 w-8" @click="deleteAttachment(attachment.id)">
                <Trash2 class="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p v-if="!task.attachments.length" class="text-sm text-gray-500 text-center py-4">
            No attachments yet
          </p>
        </div>
      </TabsContent>
    </Tabs>

    <Dialog v-model:open="editModalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>
        <TaskForm :task="task" @submit="handleUpdateTask" @cancel="editModalOpen = false" />
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="noteModalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ editingNote ? 'Edit Note' : 'Add Note' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <Textarea
            v-model="noteContent"
            placeholder="Write your note here (Markdown supported)"
            :rows="8"
          />
          <DialogFooter>
            <Button variant="outline" @click="noteModalOpen = false">Cancel</Button>
            <Button @click="saveNote">Save</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="timeEntryModalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Time Entry</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div>
            <Label>Start</Label>
            <DateTimePicker v-model="timeEntryForm.start" class="mt-1 w-full" />
          </div>
          <div>
            <Label>End</Label>
            <DateTimePicker v-model="timeEntryForm.end" class="mt-1 w-full" />
          </div>
          <div>
            <Label for="entryDescription">Description</Label>
            <Input id="entryDescription" v-model="timeEntryForm.description" placeholder="Optional description" class="mt-1" />
          </div>
          <DialogFooter>
            <Button variant="outline" @click="timeEntryModalOpen = false">Cancel</Button>
            <Button @click="saveTimeEntry">Save</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft, Pencil, Calendar, Clock, FileText, Paperclip,
  Play, Square, Trash2, Plus, CloudUpload, Download,
  Image, Video, FileIcon
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DateTimePicker } from '@/components/ui/datetime-picker'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import type { Task, TaskWithDetails, Note, Attachment, TimeEntry } from '~/composables/useTasks'

const route = useRoute()
const taskId = Number(route.params.id)

const { fetchTask, updateTask } = useTasks()
const { activeTimer, elapsed, fetchActiveTimer, startTimer, stopTimer, formatTime } = useTimer()

const task = ref<TaskWithDetails | null>(null)
const editModalOpen = ref(false)
const noteModalOpen = ref(false)
const editingNote = ref<Note | null>(null)
const noteContent = ref('')
const manualStart = ref('')
const manualEnd = ref('')
const manualDescription = ref('')
const dragover = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const timeEntryModalOpen = ref(false)
const editingTimeEntry = ref<TimeEntry | null>(null)
const timeEntryForm = reactive({
  start: '',
  end: '',
  description: ''
})

const filterFrom = ref('')
const filterTo = ref('')

const hasFilters = computed(() => filterFrom.value || filterTo.value)

const filteredTimeEntries = computed(() => {
  if (!task.value) return []

  return task.value.timeEntries.filter(entry => {
    const entryDate = new Date(entry.startTime)

    if (filterFrom.value) {
      const from = new Date(filterFrom.value)
      if (entryDate < from) return false
    }

    if (filterTo.value) {
      const to = new Date(filterTo.value)
      if (entryDate > to) return false
    }

    return true
  })
})

function clearFilters() {
  filterFrom.value = ''
  filterTo.value = ''
}

const filteredTotalTime = computed(() => {
  const total = filteredTimeEntries.value.reduce((sum, e) => sum + (e.duration || 0), 0)
  return formatTime(total)
})

const statusVariant = computed(() => {
  switch (task.value?.status) {
    case 'done': return 'default'
    case 'in_progress': return 'secondary'
    default: return 'outline'
  }
})

const priorityVariant = computed(() => {
  switch (task.value?.priority) {
    case 'high': return 'destructive'
    case 'medium': return 'secondary'
    default: return 'outline'
  }
})

await fetchActiveTimer()
task.value = await fetchTask(taskId)

const formatTotalTaskTime = computed(() => {
  if (!task.value) return '0:00'
  const total = task.value.timeEntries.reduce((sum, e) => sum + (e.duration || 0), 0)
  return formatTime(total)
})

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const TIMEZONE = 'Europe/Vienna'

function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZone: TIMEZONE
  })
}

function formatTimeOnly(date: Date | string): string {
  return new Date(date).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit',
    timeZone: TIMEZONE
  })
}

function formatDateOnly(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit', month: '2-digit',
    timeZone: TIMEZONE
  })
}

function toLocalDateString(date: Date): string {
  return date.toLocaleDateString('en-CA', { timeZone: TIMEZONE })
}

function toLocalTimeString(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', hour12: false,
    timeZone: TIMEZONE
  })
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function getFileIcon(mimetype: string) {
  if (mimetype.startsWith('image/')) return Image
  if (mimetype.startsWith('video/')) return Video
  return FileIcon
}

function renderMarkdown(content: string): string {
  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>')
}

async function handleUpdateTask(data: Partial<Task>) {
  await updateTask(taskId, data)
  task.value = await fetchTask(taskId)
  editModalOpen.value = false
}

async function handleStartTimer() {
  await startTimer(taskId)
  task.value = await fetchTask(taskId)
}

async function handleStopTimer() {
  await stopTimer()
  task.value = await fetchTask(taskId)
}

async function addManualEntry() {
  if (!manualStart.value || !manualEnd.value) return

  const startTime = new Date(manualStart.value)
  const endTime = new Date(manualEnd.value)
  const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)

  if (duration <= 0) return

  await $fetch('/api/time-entries', {
    method: 'POST',
    body: {
      taskId,
      startTime,
      endTime,
      duration,
      description: manualDescription.value || null
    }
  })

  manualStart.value = ''
  manualEnd.value = ''
  manualDescription.value = ''
  task.value = await fetchTask(taskId)
}

async function deleteTimeEntry(id: number) {
  await $fetch(`/api/time-entries/${id}`, { method: 'DELETE' })
  task.value = await fetchTask(taskId)
}

function toISOLocalString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

function openTimeEntryEditor(entry: TimeEntry) {
  editingTimeEntry.value = entry
  const startDate = new Date(entry.startTime)
  const endDate = entry.endTime ? new Date(entry.endTime) : new Date()

  timeEntryForm.start = toISOLocalString(startDate)
  timeEntryForm.end = toISOLocalString(endDate)
  timeEntryForm.description = entry.description || ''
  timeEntryModalOpen.value = true
}

async function saveTimeEntry() {
  if (!editingTimeEntry.value) return
  if (!timeEntryForm.start || !timeEntryForm.end) return

  const startTime = new Date(timeEntryForm.start)
  const endTime = new Date(timeEntryForm.end)
  const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)

  if (duration <= 0) return

  await $fetch(`/api/time-entries/${editingTimeEntry.value.id}`, {
    method: 'PUT',
    body: {
      startTime,
      endTime,
      duration,
      description: timeEntryForm.description || null
    }
  })

  timeEntryModalOpen.value = false
  task.value = await fetchTask(taskId)
}

function openNoteEditor(note?: Note) {
  editingNote.value = note || null
  noteContent.value = note?.content || ''
  noteModalOpen.value = true
}

async function saveNote() {
  if (!noteContent.value.trim()) return

  if (editingNote.value) {
    await $fetch(`/api/notes/${editingNote.value.id}`, {
      method: 'PUT',
      body: { content: noteContent.value }
    })
  } else {
    await $fetch('/api/notes', {
      method: 'POST',
      body: { taskId, content: noteContent.value }
    })
  }

  noteModalOpen.value = false
  task.value = await fetchTask(taskId)
}

async function deleteNote(id: number) {
  await $fetch(`/api/notes/${id}`, { method: 'DELETE' })
  task.value = await fetchTask(taskId)
}

async function uploadFiles(files: FileList | File[]) {
  for (const file of files) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('taskId', String(taskId))

    await $fetch('/api/attachments', {
      method: 'POST',
      body: formData
    })
  }
  task.value = await fetchTask(taskId)
}

function handleDrop(e: DragEvent) {
  dragover.value = false
  if (e.dataTransfer?.files) {
    uploadFiles(e.dataTransfer.files)
  }
}

function handleFileSelect(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files) {
    uploadFiles(target.files)
  }
}

function downloadAttachment(attachment: Attachment) {
  window.open(`/api/attachments/${attachment.id}`, '_blank')
}

async function deleteAttachment(id: number) {
  await $fetch(`/api/attachments/${id}`, { method: 'DELETE' })
  task.value = await fetchTask(taskId)
}
</script>

<style>
.prose code {
  @apply bg-gray-100 px-1 py-0.5 rounded text-indigo-600;
}
</style>
