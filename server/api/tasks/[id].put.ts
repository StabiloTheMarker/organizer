import { db } from '../../database'
import { tasks } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  const result = await db.update(tasks)
    .set({
      projectId: body.projectId,
      title: body.title,
      description: body.description,
      status: body.status,
      priority: body.priority,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      updatedAt: new Date()
    })
    .where(eq(tasks.id, id))
    .returning()

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Task not found' })
  }

  return result[0]
})
