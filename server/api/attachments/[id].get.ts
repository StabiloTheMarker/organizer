import { db } from '../../database'
import { attachments } from '../../database/schema'
import { eq } from 'drizzle-orm'
import { createReadStream } from 'fs'
import { join } from 'path'
import { sendStream, setHeader } from 'h3'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const result = await db.select().from(attachments).where(eq(attachments.id, id))

  if (!result.length) {
    throw createError({ statusCode: 404, message: 'Attachment not found' })
  }

  const attachment = result[0]
  const filepath = join(process.cwd(), 'uploads', attachment.filepath)

  setHeader(event, 'Content-Type', attachment.mimetype)
  setHeader(event, 'Content-Disposition', `attachment; filename="${attachment.filename}"`)

  return sendStream(event, createReadStream(filepath))
})
