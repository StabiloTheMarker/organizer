<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent class="p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-indigo-100 rounded-lg">
              <Folder class="h-6 w-6 text-indigo-500" />
            </div>
            <div>
              <p class="text-sm text-gray-500">Projects</p>
              <p class="text-2xl font-bold text-gray-900">{{ stats?.projectCount ?? 0 }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-yellow-100 rounded-lg">
              <Clock class="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p class="text-sm text-gray-500">In Progress</p>
              <p class="text-2xl font-bold text-gray-900">{{ stats?.tasksByStatus?.in_progress ?? 0 }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-green-100 rounded-lg">
              <CheckCircle class="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p class="text-sm text-gray-500">Completed</p>
              <p class="text-2xl font-bold text-gray-900">{{ stats?.tasksByStatus?.done ?? 0 }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-purple-100 rounded-lg">
              <Play class="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p class="text-sm text-gray-500">Time Tracked</p>
              <p class="text-2xl font-bold text-gray-900">{{ formatTotalTime(stats?.totalTimeSeconds ?? 0) }}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader class="pb-2">
          <div class="flex items-center justify-between">
            <CardTitle class="text-base">Recent Tasks</CardTitle>
            <Button variant="ghost" size="sm" as-child>
              <NuxtLink to="/tasks" class="flex items-center gap-1">
                View All
                <ArrowRight class="h-4 w-4" />
              </NuxtLink>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="space-y-2">
            <div
              v-for="task in recentTasks"
              :key="task.id"
              class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              @click="navigateTo(`/tasks/${task.id}`)"
            >
              <Badge :variant="task.status === 'done' ? 'default' : task.status === 'in_progress' ? 'secondary' : 'outline'">
                {{ task.status.replace('_', ' ') }}
              </Badge>
              <span class="text-sm text-gray-900 flex-1 truncate">{{ task.title }}</span>
              <span
                v-if="task.project"
                class="text-xs px-2 py-0.5 rounded"
                :style="{ backgroundColor: task.project.color + '20', color: task.project.color }"
              >
                {{ task.project.name }}
              </span>
            </div>
            <p v-if="!recentTasks.length" class="text-sm text-gray-500 text-center py-4">No tasks yet</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="pb-2">
          <div class="flex items-center justify-between">
            <CardTitle class="text-base">Projects</CardTitle>
            <Button variant="ghost" size="sm" as-child>
              <NuxtLink to="/projects" class="flex items-center gap-1">
                View All
                <ArrowRight class="h-4 w-4" />
              </NuxtLink>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="space-y-2">
            <NuxtLink
              v-for="project in recentProjects"
              :key="project.id"
              :to="`/projects/${project.id}`"
              class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: project.color }" />
              <span class="text-sm text-gray-900 flex-1">{{ project.name }}</span>
              <Badge :variant="project.status === 'active' ? 'default' : 'secondary'">
                {{ project.status }}
              </Badge>
            </NuxtLink>
            <p v-if="!recentProjects.length" class="text-sm text-gray-500 text-center py-4">No projects yet</p>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Folder, Clock, CheckCircle, Play, ArrowRight } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const { data: stats } = await useFetch('/api/stats')
const { tasks: recentTasks, fetchTasks } = useTasks()
const { projects: recentProjects, fetchProjects } = useProjects()

await Promise.all([fetchTasks(), fetchProjects()])

function formatTotalTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${mins}m`
}
</script>
