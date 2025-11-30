<template>
  <form @submit.prevent="handleSubmit">
    <div class="space-y-4">
      <div>
        <Label for="title">Title *</Label>
        <Input
          id="title"
          v-model="form.title"
          type="text"
          placeholder="Task title"
          class="mt-1"
        />
      </div>

      <div>
        <Label for="description">Description</Label>
        <Textarea
          id="description"
          v-model="form.description"
          placeholder="Task description"
          :rows="3"
          class="mt-1"
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <Label for="status">Status</Label>
          <Select v-model="form.status">
            <SelectTrigger class="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="opt in statusOptions" :key="opt" :value="opt">
                {{ opt.replace('_', ' ') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label for="priority">Priority</Label>
          <Select v-model="form.priority">
            <SelectTrigger class="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="opt in priorityOptions" :key="opt" :value="opt">
                {{ opt }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label for="dueDate">Due Date</Label>
        <Input
          id="dueDate"
          v-model="form.dueDate"
          type="date"
          class="mt-1"
        />
      </div>

      <div v-if="!projectId">
        <Label for="project">Project</Label>
        <Select v-model="form.projectId">
          <SelectTrigger class="mt-1">
            <SelectValue placeholder="No project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="opt in projectOptions" :key="opt.value ?? 'none'" :value="opt.value">
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div class="flex justify-end gap-2 pt-4">
        <Button variant="outline" type="button" @click="emit('cancel')">Cancel</Button>
        <Button type="submit" :disabled="loading">
          {{ task ? 'Update' : 'Create' }} Task
        </Button>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import type { Task } from '~/composables/useTasks'

const props = defineProps<{
  task?: Task | null
  projectId?: number
}>()

const emit = defineEmits<{
  submit: [data: Partial<Task>]
  cancel: []
}>()

const { projects, fetchProjects } = useProjects()
const loading = ref(false)

const statusOptions = ['todo', 'in_progress', 'done']
const priorityOptions = ['low', 'medium', 'high']

const projectOptions = computed(() => [
  { value: null, label: 'No project' },
  ...projects.value.map(p => ({ value: p.id, label: p.name }))
])

const form = reactive({
  title: props.task?.title || '',
  description: props.task?.description || '',
  status: props.task?.status || 'todo',
  priority: props.task?.priority || 'medium',
  dueDate: props.task?.dueDate ? new Date(props.task.dueDate).toISOString().split('T')[0] : '',
  projectId: props.projectId || props.task?.projectId || null
})

onMounted(() => {
  if (!props.projectId) {
    fetchProjects()
  }
})

watch(() => props.task, (newTask) => {
  if (newTask) {
    form.title = newTask.title
    form.description = newTask.description || ''
    form.status = newTask.status
    form.priority = newTask.priority
    form.dueDate = newTask.dueDate ? new Date(newTask.dueDate).toISOString().split('T')[0] : ''
    form.projectId = props.projectId || newTask.projectId || null
  }
}, { immediate: true })

async function handleSubmit() {
  if (!form.title.trim()) return

  loading.value = true
  try {
    emit('submit', {
      title: form.title,
      description: form.description || null,
      status: form.status as Task['status'],
      priority: form.priority as Task['priority'],
      dueDate: form.dueDate || null,
      projectId: form.projectId
    })
  } finally {
    loading.value = false
  }
}
</script>
