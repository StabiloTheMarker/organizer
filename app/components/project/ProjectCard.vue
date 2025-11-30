<template>
  <div
    class="bg-white border border-gray-200 rounded-lg p-4 hover:ring-1 hover:ring-gray-300 transition-all cursor-pointer"
    @click="navigateTo(`/projects/${project.id}`)"
  >
    <div class="flex items-start gap-3">
      <div class="w-3 h-3 rounded-full mt-1.5 flex-shrink-0" :style="{ backgroundColor: project.color }" />
      <div class="flex-1 min-w-0">
        <h3 class="font-medium text-gray-900 truncate">{{ project.name }}</h3>
        <p v-if="project.description" class="text-sm text-gray-500 line-clamp-2 mt-1">
          {{ project.description }}
        </p>
        <div class="flex items-center gap-2 mt-3">
          <Badge :variant="statusVariant">
            {{ project.status }}
          </Badge>
        </div>
      </div>
      <div class="relative" @click.stop>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="icon" class="h-8 w-8">
              <MoreVertical class="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem @click="emit('edit', project)">
              <Pencil class="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem class="text-red-600" @click="emit('delete', project)">
              <Trash2 class="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MoreVertical, Pencil, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import type { Project } from '~/composables/useProjects'

const props = defineProps<{
  project: Project
}>()

const emit = defineEmits<{
  edit: [project: Project]
  delete: [project: Project]
}>()

const statusVariant = computed(() => {
  switch (props.project.status) {
    case 'active': return 'default'
    case 'completed': return 'secondary'
    default: return 'outline'
  }
})
</script>
