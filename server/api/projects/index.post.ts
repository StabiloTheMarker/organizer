import { db } from '../../database'
import { projects } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = await db.insert(projects).values({
    name: body.name,
    description: body.description,
    color: body.color,
    status: body.status || 'active'
  }).returning()

  return result[0]
})
