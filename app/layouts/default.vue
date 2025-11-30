<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Mobile sidebar -->
    <Sheet v-model:open="sidebarOpen">
      <SheetContent side="left" class="w-64">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav class="space-y-1 mt-4">
          <NuxtLink
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="h-5 w-5" />
            {{ item.label }}
          </NuxtLink>
        </nav>
      </SheetContent>
    </Sheet>

    <header class="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div class="flex h-14 items-center gap-4 px-4">
        <Button variant="ghost" size="icon" class="lg:hidden" @click="sidebarOpen = true">
          <Menu class="h-5 w-5" />
        </Button>

        <NuxtLink to="/" class="flex items-center gap-2">
          <ClipboardCheck class="h-6 w-6 text-indigo-500" />
          <span class="font-semibold text-gray-900 hidden sm:inline">Organizer</span>
        </NuxtLink>

        <nav class="hidden lg:flex items-center gap-1 ml-6">
          <NuxtLink
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <component :is="item.icon" class="h-4 w-4" />
            {{ item.label }}
          </NuxtLink>
        </nav>

        <div class="flex-1" />

        <TimerTimeSummary />
        <TimerWidget />
      </div>
    </header>

    <main class="container mx-auto px-4 py-6 max-w-6xl">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { Menu, Home, Folder, ClipboardList, ClipboardCheck } from 'lucide-vue-next'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'

const sidebarOpen = ref(false)

const navigation = [
  { label: 'Dashboard', to: '/', icon: Home },
  { label: 'Projects', to: '/projects', icon: Folder },
  { label: 'All Tasks', to: '/tasks', icon: ClipboardList }
]
</script>
