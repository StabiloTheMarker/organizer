import { db } from '../../database'
import { tasks, projects, timeEntries, notes, attachments } from '../../database/schema'
import { eq, desc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const taskResult = await db.select({
    id: tasks.id,
    projectId: tasks.projectId,
    title: tasks.title,
    description: tasks.description,
    status: tasks.status,
    priority: tasks.priority,
    dueDate: tasks.dueDate,
    createdAt: tasks.createdAt,
    updatedAt: tasks.updatedAt,
    project: {
      id: projects.id,
      name: projects.name,
      color: projects.color
    }
  })
    .from(tasks)
    .leftJoin(projects, eq(tasks.projectId, projects.id))
    .where(eq(tasks.id, id))

  if (!taskResult.length) {
    throw createError({ statusCode: 404, message: 'Task not found' })
  }

  const task = taskResult[0]

  const taskTimeEntries = await db.select()
    .from(timeEntries)
    .where(eq(timeEntries.taskId, id))
    .orderBy(desc(timeEntries.startTime))

  const taskNotes = await db.select()
    .from(notes)
    .where(eq(notes.taskId, id))
    .orderBy(desc(notes.createdAt))

  const taskAttachments = await db.select()
    .from(attachments)
    .where(eq(attachments.taskId, id))
    .orderBy(desc(attachments.createdAt))

  return {
    ...task,
    timeEntries: taskTimeEntries,
    notes: taskNotes,
    attachments: taskAttachments
  }
})
