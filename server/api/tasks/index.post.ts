import { db } from '../../database'
import { tasks } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = await db.insert(tasks).values({
    projectId: body.projectId,
    title: body.title,
    description: body.description,
    status: body.status || 'todo',
    priority: body.priority || 'medium',
    dueDate: body.dueDate ? new Date(body.dueDate) : null
  }).returning()

  return result[0]
})
