<template>
  <div>
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" size="icon" as-child>
        <NuxtLink to="/projects">
          <ArrowLeft class="h-4 w-4" />
        </NuxtLink>
      </Button>
      <div class="flex items-center gap-3 flex-1">
        <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: project?.color }" />
        <h1 class="text-2xl font-bold text-gray-900">{{ project?.name }}</h1>
        <Badge v-if="project" :variant="statusVariant">
          {{ project.status }}
        </Badge>
      </div>
      <Button @click="openCreateTask">
        <Plus class="h-4 w-4 mr-2" />
        New Task
      </Button>
    </div>

    <p v-if="project?.description" class="text-gray-600 mb-6">{{ project.description }}</p>

    <div class="flex items-center gap-2 mb-4">
      <Select v-model="statusFilter">
        <SelectTrigger class="w-40">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="opt in statusOptions" :key="opt.value ?? 'all'" :value="opt.value">
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <Loader2 class="h-8 w-8 text-gray-500 animate-spin" />
    </div>

    <div v-else-if="filteredTasks.length" class="space-y-2">
      <TaskCard
        v-for="task in filteredTasks"
        :key="task.id"
        :task="task"
        @edit="openEditTask"
        @delete="confirmDeleteTask"
        @status-change="handleStatusChange"
      />
    </div>

    <div v-else class="text-center py-12">
      <ClipboardList class="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h3 class="text-lg font-medium text-gray-700 mb-2">No tasks yet</h3>
      <p class="text-gray-500 mb-4">Create your first task for this project</p>
      <Button @click="openCreateTask">
        <Plus class="h-4 w-4 mr-2" />
        Create Task
      </Button>
    </div>

    <Dialog v-model:open="taskModalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ editingTask ? 'Edit Task' : 'New Task' }}</DialogTitle>
        </DialogHeader>
        <TaskForm
          :task="editingTask"
          :project-id="Number(route.params.id)"
          @submit="handleTaskSubmit"
          @cancel="taskModalOpen = false"
        />
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="deleteTaskModalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Task</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{{ deletingTask?.title }}"?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="deleteTaskModalOpen = false">Cancel</Button>
          <Button variant="destructive" @click="handleDeleteTask">Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Plus, ClipboardList, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import type { Task } from '~/composables/useTasks'

const route = useRoute()
const projectId = Number(route.params.id)

const { data: project } = await useFetch(`/api/projects/${projectId}`)
const { tasks, loading, fetchTasks, createTask, updateTask, deleteTask } = useTasks()

const statusFilter = ref<string | null>(null)
const taskModalOpen = ref(false)
const deleteTaskModalOpen = ref(false)
const editingTask = ref<Task | null>(null)
const deletingTask = ref<Task | null>(null)

const statusOptions = [
  { value: null, label: 'All statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' }
]

const statusVariant = computed(() => {
  switch (project.value?.status) {
    case 'active': return 'default'
    case 'completed': return 'secondary'
    default: return 'outline'
  }
})

await fetchTasks(projectId)

const filteredTasks = computed(() => {
  if (!statusFilter.value) return tasks.value
  return tasks.value.filter(t => t.status === statusFilter.value)
})

function openCreateTask() {
  editingTask.value = null
  taskModalOpen.value = true
}

function openEditTask(task: Task) {
  editingTask.value = task
  taskModalOpen.value = true
}

function confirmDeleteTask(task: Task) {
  deletingTask.value = task
  deleteTaskModalOpen.value = true
}

async function handleTaskSubmit(data: Partial<Task>) {
  if (editingTask.value) {
    await updateTask(editingTask.value.id, data)
  } else {
    await createTask({ ...data, projectId })
  }
  taskModalOpen.value = false
}

async function handleDeleteTask() {
  if (deletingTask.value) {
    await deleteTask(deletingTask.value.id)
    deleteTaskModalOpen.value = false
  }
}

async function handleStatusChange(task: Task, status: string) {
  await updateTask(task.id, { status: status as Task['status'] })
}
</script>
