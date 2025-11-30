import { db } from '../../database'
import { notes } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  await db.delete(notes).where(eq(notes.id, id))

  return { success: true }
})
