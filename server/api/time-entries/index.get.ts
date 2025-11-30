import { db } from '../../database'
import { timeEntries, tasks, projects } from '../../database/schema'
import { eq, desc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const entries = await db
    .select({
      id: timeEntries.id,
      taskId: timeEntries.taskId,
      startTime: timeEntries.startTime,
      endTime: timeEntries.endTime,
      duration: timeEntries.duration,
      description: timeEntries.description,
      createdAt: timeEntries.createdAt,
      taskTitle: tasks.title,
      projectId: tasks.projectId,
      projectName: projects.name,
      projectColor: projects.color
    })
    .from(timeEntries)
    .innerJoin(tasks, eq(timeEntries.taskId, tasks.id))
    .leftJoin(projects, eq(tasks.projectId, projects.id))
    .orderBy(desc(timeEntries.startTime))

  return entries
})
