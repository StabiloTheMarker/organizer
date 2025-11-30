import { db } from '../database'
import { projects, tasks, timeEntries } from '../database/schema'
import { count, sum, eq, isNotNull } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const projectCount = await db.select({ count: count() }).from(projects)

  const taskCounts = await db.select({
    status: tasks.status,
    count: count()
  })
    .from(tasks)
    .groupBy(tasks.status)

  const totalTime = await db.select({
    total: sum(timeEntries.duration)
  })
    .from(timeEntries)
    .where(isNotNull(timeEntries.duration))

  const tasksByStatus = {
    todo: 0,
    in_progress: 0,
    done: 0
  }

  for (const row of taskCounts) {
    if (row.status) {
      tasksByStatus[row.status as keyof typeof tasksByStatus] = row.count
    }
  }

  return {
    projectCount: projectCount[0]?.count || 0,
    tasksByStatus,
    totalTasks: tasksByStatus.todo + tasksByStatus.in_progress + tasksByStatus.done,
    totalTimeSeconds: Number(totalTime[0]?.total) || 0
  }
})
