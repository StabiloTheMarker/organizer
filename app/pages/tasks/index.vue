<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">All Tasks</h1>
      <Button @click="openCreateTask">
        <Plus class="h-4 w-4 mr-2" />
        New Task
      </Button>
    </div>

    <div class="flex items-center gap-2 mb-4 flex-wrap">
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
      <Select v-model="priorityFilter">
        <SelectTrigger class="w-40">
          <SelectValue placeholder="All priorities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="opt in priorityOptions" :key="opt.value ?? 'all'" :value="opt.value">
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
      <p class="text-gray-500 mb-4">Create your first task to get started</p>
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
import { Plus, ClipboardList, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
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

const { tasks, loading, fetchTasks, createTask, updateTask, deleteTask } = useTasks()

const statusFilter = ref<string | null>(null)
const priorityFilter = ref<string | null>(null)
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

const priorityOptions = [
  { value: null, label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
]

await fetchTasks()

const filteredTasks = computed(() => {
  let result = tasks.value
  if (statusFilter.value) {
    result = result.filter(t => t.status === statusFilter.value)
  }
  if (priorityFilter.value) {
    result = result.filter(t => t.priority === priorityFilter.value)
  }
  return result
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
    await createTask(data)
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
