import { db } from '../../database'
import { tasks } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  await db.delete(tasks).where(eq(tasks.id, id))

  return { success: true }
})
