import { db } from '../../database'
import { tasks, projects } from '../../database/schema'
import { desc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const projectId = query.projectId ? Number(query.projectId) : null
  const status = query.status as string | null

  let q = db.select({
    id: tasks.id,
    projectId: tasks.projectId,
    title: tasks.title,
    description: tasks.description,
    status: tasks.status,
    priority: tasks.priority,
    dueDate: tasks.dueDate,
    createdAt: tasks.createdAt,
    updatedAt: tasks.updatedAt,
    project: {
      id: projects.id,
      name: projects.name,
      color: projects.color
    }
  })
    .from(tasks)
    .leftJoin(projects, eq(tasks.projectId, projects.id))
    .orderBy(desc(tasks.createdAt))
    .$dynamic()

  if (projectId) {
    q = q.where(eq(tasks.projectId, projectId))
  }

  if (status) {
    q = q.where(eq(tasks.status, status as 'todo' | 'in_progress' | 'done'))
  }

  return await q
})
