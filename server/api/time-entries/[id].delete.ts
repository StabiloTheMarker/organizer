import { db } from '../../database'
import { timeEntries } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  await db.delete(timeEntries).where(eq(timeEntries.id, id))

  return { success: true }
})
