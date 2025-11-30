export interface Task {
  id: number
  projectId: number | null
  title: string
  description: string | null
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  dueDate: Date | null
  createdAt: Date
  updatedAt: Date
  project?: {
    id: number
    name: string
    color: string | null
  } | null
}

export interface TaskWithDetails extends Task {
  timeEntries: TimeEntry[]
  notes: Note[]
  attachments: Attachment[]
}

export interface TimeEntry {
  id: number
  taskId: number
  startTime: Date
  endTime: Date | null
  duration: number | null
  description: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Note {
  id: number
  taskId: number
  content: string
  createdAt: Date
  updatedAt: Date
}

export interface Attachment {
  id: number
  taskId: number
  filename: string
  filepath: string
  mimetype: string
  size: number
  createdAt: Date
  updatedAt: Date
}

export function useTasks() {
  const tasks = useState<Task[]>('tasks', () => [])
  const loading = useState('tasks-loading', () => false)

  async function fetchTasks(projectId?: number, status?: string) {
    loading.value = true
    try {
      const query: Record<string, string> = {}
      if (projectId) query.projectId = String(projectId)
      if (status) query.status = status

      const data = await $fetch<Task[]>('/api/tasks', { query })
      tasks.value = data
    } finally {
      loading.value = false
    }
  }

  async function fetchTask(id: number): Promise<TaskWithDetails> {
    return await $fetch<TaskWithDetails>(`/api/tasks/${id}`)
  }

  async function createTask(task: Partial<Task>) {
    const created = await $fetch<Task>('/api/tasks', {
      method: 'POST',
      body: task
    })
    tasks.value.unshift(created)
    return created
  }

  async function updateTask(id: number, task: Partial<Task>) {
    const updated = await $fetch<Task>(`/api/tasks/${id}`, {
      method: 'PUT',
      body: task
    })
    const index = tasks.value.findIndex(t => t.id === id)
    if (index !== -1) {
      tasks.value[index] = { ...tasks.value[index], ...updated }
    }
    return updated
  }

  async function deleteTask(id: number) {
    await $fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    tasks.value = tasks.value.filter(t => t.id !== id)
  }

  return {
    tasks,
    loading,
    fetchTasks,
    fetchTask,
    createTask,
    updateTask,
    deleteTask
  }
}
