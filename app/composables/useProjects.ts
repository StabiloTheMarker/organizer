export interface Project {
  id: number
  name: string
  description: string | null
  color: string | null
  status: 'active' | 'completed' | 'archived'
  createdAt: Date
  updatedAt: Date
}

export function useProjects() {
  const projects = useState<Project[]>('projects', () => [])
  const loading = useState('projects-loading', () => false)

  async function fetchProjects() {
    loading.value = true
    try {
      const data = await $fetch<Project[]>('/api/projects')
      projects.value = data
    } finally {
      loading.value = false
    }
  }

  async function createProject(project: Partial<Project>) {
    const created = await $fetch<Project>('/api/projects', {
      method: 'POST',
      body: project
    })
    projects.value.unshift(created)
    return created
  }

  async function updateProject(id: number, project: Partial<Project>) {
    const updated = await $fetch<Project>(`/api/projects/${id}`, {
      method: 'PUT',
      body: project
    })
    const index = projects.value.findIndex(p => p.id === id)
    if (index !== -1) {
      projects.value[index] = updated
    }
    return updated
  }

  async function deleteProject(id: number) {
    await $fetch(`/api/projects/${id}`, { method: 'DELETE' })
    projects.value = projects.value.filter(p => p.id !== id)
  }

  return {
    projects,
    loading,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject
  }
}
