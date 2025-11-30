import { db } from '../../database'
import { notes } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = await db.insert(notes).values({
    taskId: body.taskId,
    content: body.content
  }).returning()

  return result[0]
})
