import { db } from '../../database'
import { attachments } from '../../database/schema'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)

  if (!formData) {
    throw createError({ statusCode: 400, message: 'No file uploaded' })
  }

  const file = formData.find(f => f.name === 'file')
  const taskIdField = formData.find(f => f.name === 'taskId')

  if (!file || !taskIdField) {
    throw createError({ statusCode: 400, message: 'File and taskId are required' })
  }

  const taskId = Number(taskIdField.data.toString())
  const originalFilename = file.filename || 'unnamed'
  const mimetype = file.type || 'application/octet-stream'
  const ext = originalFilename.split('.').pop() || ''
  const storedFilename = `${randomUUID()}.${ext}`

  const uploadDir = join(process.cwd(), 'uploads')
  await mkdir(uploadDir, { recursive: true })

  const filepath = join(uploadDir, storedFilename)
  await writeFile(filepath, file.data)

  const result = await db.insert(attachments).values({
    taskId,
    filename: originalFilename,
    filepath: storedFilename,
    mimetype,
    size: file.data.length
  }).returning()

  return result[0]
})
