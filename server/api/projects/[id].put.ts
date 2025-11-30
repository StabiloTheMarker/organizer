import { db } from '../../database'
import { projects } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  const result = await db.update(projects)
    .set({
      name: body.name,
      description: body.description,
      color: body.color,
      status: body.status,
      updatedAt: new Date()
    })
    .where(eq(projects.id, id))
    .returning()

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Project not found' })
  }

  return result[0]
})
