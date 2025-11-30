import { db } from '../../database'
import { projects } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const result = await db.select().from(projects).where(eq(projects.id, id))

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Project not found' })
  }

  return result[0]
})
