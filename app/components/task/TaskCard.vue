<template>
  <div
    class="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors cursor-pointer"
    @click="navigateTo(`/tasks/${task.id}`)"
  >
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <button
          class="w-5 h-5 rounded border-2 flex items-center justify-center transition-colors"
          :class="statusClasses"
          @click.stop
        >
          <Check v-if="task.status === 'done'" class="w-3 h-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem @click.stop="emit('statusChange', task, 'todo')">To Do</DropdownMenuItem>
        <DropdownMenuItem @click.stop="emit('statusChange', task, 'in_progress')">In Progress</DropdownMenuItem>
        <DropdownMenuItem @click.stop="emit('statusChange', task, 'done')">Done</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-900" :class="{ 'line-through text-gray-400': task.status === 'done' }">
          {{ task.title }}
        </span>
        <Badge :variant="priorityVariant" class="text-xs">
          {{ task.priority }}
        </Badge>
      </div>
      <div v-if="task.dueDate || task.project" class="flex items-center gap-2 mt-1">
        <span
          v-if="task.project"
          class="text-xs px-1.5 py-0.5 rounded"
          :style="{ backgroundColor: task.project.color + '20', color: task.project.color }"
        >
          {{ task.project.name }}
        </span>
        <span v-if="task.dueDate" class="text-xs text-gray-500 flex items-center gap-1">
          <Calendar class="w-3 h-3" />
          {{ formatDate(task.dueDate) }}
        </span>
      </div>
    </div>

    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="ghost" size="icon" class="h-8 w-8" @click.stop>
          <MoreVertical class="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem @click.stop="emit('edit', task)">
          <Pencil class="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem class="text-red-600" @click.stop="emit('delete', task)">
          <Trash2 class="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>

<script setup lang="ts">
import { Check, Calendar, MoreVertical, Pencil, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import type { Task } from '~/composables/useTasks'

const props = defineProps<{
  task: Task
}>()

const emit = defineEmits<{
  edit: [task: Task]
  delete: [task: Task]
  statusChange: [task: Task, status: string]
}>()

const statusClasses = computed(() => {
  switch (props.task.status) {
    case 'done':
      return 'border-green-500 bg-green-500 text-white'
    case 'in_progress':
      return 'border-yellow-500 bg-yellow-500/20'
    default:
      return 'border-gray-300'
  }
})

const priorityVariant = computed(() => {
  switch (props.task.priority) {
    case 'high': return 'destructive'
    case 'medium': return 'secondary'
    default: return 'outline'
  }
})

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>
