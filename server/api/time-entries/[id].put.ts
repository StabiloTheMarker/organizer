import { db } from '../../database'
import { timeEntries } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  const updateData: Record<string, unknown> = {
    updatedAt: new Date()
  }

  if (body.endTime !== undefined) {
    updateData.endTime = body.endTime ? new Date(body.endTime) : null
  }
  if (body.duration !== undefined) {
    updateData.duration = body.duration
  }
  if (body.description !== undefined) {
    updateData.description = body.description
  }
  if (body.startTime !== undefined) {
    updateData.startTime = new Date(body.startTime)
  }

  const result = await db.update(timeEntries)
    .set(updateData)
    .where(eq(timeEntries.id, id))
    .returning()

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Time entry not found' })
  }

  return result[0]
})
