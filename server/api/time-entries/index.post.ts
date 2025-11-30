import { db } from '../../database'
import { timeEntries } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = await db.insert(timeEntries).values({
    taskId: body.taskId,
    startTime: body.startTime ? new Date(body.startTime) : new Date(),
    endTime: body.endTime ? new Date(body.endTime) : null,
    duration: body.duration || null,
    description: body.description
  }).returning()

  return result[0]
})
