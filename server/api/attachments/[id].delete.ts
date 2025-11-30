import { db } from '../../database'
import { attachments } from '../../database/schema'
import { eq } from 'drizzle-orm'
import { unlink } from 'fs/promises'
import { join } from 'path'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const result = await db.select().from(attachments).where(eq(attachments.id, id))

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Attachment not found' })
  }

  const attachment = result[0]
  const filepath = join(process.cwd(), 'uploads', attachment.filepath)

  try {
    await unlink(filepath)
  } catch {
    // File may already be deleted
  }

  await db.delete(attachments).where(eq(attachments.id, id))

  return { success: true }
})
