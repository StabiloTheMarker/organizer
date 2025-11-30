<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Projects</h1>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        New Project
      </Button>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <Loader2 class="h-8 w-8 text-gray-500 animate-spin" />
    </div>

    <div v-else-if="projects.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <ProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
        @edit="openEditModal"
        @delete="confirmDelete"
      />
    </div>

    <div v-else class="text-center py-12">
      <Folder class="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h3 class="text-lg font-medium text-gray-700 mb-2">No projects yet</h3>
      <p class="text-gray-500 mb-4">Create your first project to get started</p>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        Create Project
      </Button>
    </div>

    <Dialog v-model:open="modalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ editingProject ? 'Edit Project' : 'New Project' }}</DialogTitle>
        </DialogHeader>
        <ProjectForm
          :project="editingProject"
          @submit="handleSubmit"
          @cancel="modalOpen = false"
        />
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="deleteModalOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Project</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{{ deletingProject?.name }}"?
            This will also delete all associated tasks.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="deleteModalOpen = false">Cancel</Button>
          <Button variant="destructive" @click="handleDelete">Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Plus, Folder, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import type { Project } from '~/composables/useProjects'

const { projects, loading, fetchProjects, createProject, updateProject, deleteProject } = useProjects()

const modalOpen = ref(false)
const deleteModalOpen = ref(false)
const editingProject = ref<Project | null>(null)
const deletingProject = ref<Project | null>(null)

await fetchProjects()

function openCreateModal() {
  editingProject.value = null
  modalOpen.value = true
}

function openEditModal(project: Project) {
  editingProject.value = project
  modalOpen.value = true
}

function confirmDelete(project: Project) {
  deletingProject.value = project
  deleteModalOpen.value = true
}

async function handleSubmit(data: Partial<Project>) {
  if (editingProject.value) {
    await updateProject(editingProject.value.id, data)
  } else {
    await createProject(data)
  }
  modalOpen.value = false
}

async function handleDelete() {
  if (deletingProject.value) {
    await deleteProject(deletingProject.value.id)
    deleteModalOpen.value = false
  }
}
</script>
