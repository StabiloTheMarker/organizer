<template>
  <form @submit.prevent="handleSubmit">
    <div class="space-y-4">
      <div>
        <Label for="name">Name *</Label>
        <Input
          id="name"
          v-model="form.name"
          type="text"
          placeholder="Project name"
          class="mt-1"
        />
      </div>

      <div>
        <Label for="description">Description</Label>
        <Textarea
          id="description"
          v-model="form.description"
          placeholder="Project description"
          :rows="3"
          class="mt-1"
        />
      </div>

      <div>
        <Label>Color</Label>
        <div class="flex gap-2 flex-wrap mt-1">
          <button
            v-for="color in colors"
            :key="color"
            type="button"
            class="w-8 h-8 rounded-full transition-transform hover:scale-110"
            :class="{ 'ring-2 ring-indigo-500 ring-offset-2': form.color === color }"
            :style="{ backgroundColor: color }"
            @click="form.color = color"
          />
        </div>
      </div>

      <div>
        <Label for="status">Status</Label>
        <Select v-model="form.status">
          <SelectTrigger class="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="opt in statusOptions" :key="opt" :value="opt">
              {{ opt }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div class="flex justify-end gap-2 pt-4">
        <Button variant="outline" type="button" @click="emit('cancel')">Cancel</Button>
        <Button type="submit" :disabled="loading">
          {{ project ? 'Update' : 'Create' }} Project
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
import type { Project } from '~/composables/useProjects'

const props = defineProps<{
  project?: Project | null
}>()

const emit = defineEmits<{
  submit: [data: Partial<Project>]
  cancel: []
}>()

const loading = ref(false)

const colors = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6', '#64748b', '#78716c'
]

const statusOptions = ['active', 'completed', 'archived']

const form = reactive({
  name: props.project?.name || '',
  description: props.project?.description || '',
  color: props.project?.color || '#6366f1',
  status: props.project?.status || 'active'
})

watch(() => props.project, (newProject) => {
  if (newProject) {
    form.name = newProject.name
    form.description = newProject.description || ''
    form.color = newProject.color || '#6366f1'
    form.status = newProject.status
  }
}, { immediate: true })

async function handleSubmit() {
  if (!form.name.trim()) return

  loading.value = true
  try {
    emit('submit', { ...form })
  } finally {
    loading.value = false
  }
}
</script>
