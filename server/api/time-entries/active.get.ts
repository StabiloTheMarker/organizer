import { db } from '../../database'
import { timeEntries, tasks } from '../../database/schema'
import { isNull, eq } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const result = await db.select({
    id: timeEntries.id,
    taskId: timeEntries.taskId,
    startTime: timeEntries.startTime,
    description: timeEntries.description,
    task: {
      id: tasks.id,
      title: tasks.title
    }
  })
    .from(timeEntries)
    .leftJoin(tasks, eq(timeEntries.taskId, tasks.id))
    .where(isNull(timeEntries.endTime))
    .limit(1)

  return result[0] || null
})
