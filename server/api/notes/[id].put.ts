import { db } from '../../database'
import { notes } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  const result = await db.update(notes)
    .set({
      content: body.content,
      updatedAt: new Date()
    })
    .where(eq(notes.id, id))
    .returning()

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Note not found' })
  }

  return result[0]
})
