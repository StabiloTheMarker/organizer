<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { cn } from '@/lib/utils'
import { Calendar, Clock } from 'lucide-vue-next'

const props = defineProps<{
  modelValue?: string
  class?: string
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const isOpen = ref(false)
const pickerRef = ref<HTMLElement | null>(null)

// Parse modelValue into date and time parts
const datePart = computed(() => {
  if (!props.modelValue) return ''
  return props.modelValue.split('T')[0] || ''
})

const timePart = computed(() => {
  if (!props.modelValue) return ''
  const parts = props.modelValue.split('T')
  return parts[1]?.substring(0, 5) || ''
})

const selectedDate = ref(datePart.value)
const selectedHour = ref(timePart.value ? parseInt(timePart.value.split(':')[0]) : 0)
const selectedMinute = ref(timePart.value ? parseInt(timePart.value.split(':')[1]) : 0)

watch(() => props.modelValue, (val) => {
  if (val) {
    selectedDate.value = val.split('T')[0] || ''
    const time = val.split('T')[1]?.substring(0, 5) || ''
    if (time) {
      selectedHour.value = parseInt(time.split(':')[0])
      selectedMinute.value = parseInt(time.split(':')[1])
    }
  } else {
    selectedDate.value = ''
    selectedHour.value = 0
    selectedMinute.value = 0
  }
})

const displayValue = computed(() => {
  if (!selectedDate.value) return ''
  const date = new Date(selectedDate.value)
  const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const timeStr = `${String(selectedHour.value).padStart(2, '0')}:${String(selectedMinute.value).padStart(2, '0')}`
  return `${dateStr} ${timeStr}`
})

function updateValue() {
  if (!selectedDate.value) {
    emit('update:modelValue', '')
    return
  }
  const timeStr = `${String(selectedHour.value).padStart(2, '0')}:${String(selectedMinute.value).padStart(2, '0')}`
  emit('update:modelValue', `${selectedDate.value}T${timeStr}`)
}

function handleDateChange(e: Event) {
  selectedDate.value = (e.target as HTMLInputElement).value
  updateValue()
}

function adjustHour(delta: number) {
  selectedHour.value = (selectedHour.value + delta + 24) % 24
  updateValue()
}

function adjustMinute(delta: number) {
  selectedMinute.value = (selectedMinute.value + delta + 60) % 60
  updateValue()
}

function setHour(h: number) {
  selectedHour.value = h
  updateValue()
}

function setMinute(m: number) {
  selectedMinute.value = m
  updateValue()
}

function handleClickOutside(e: MouseEvent) {
  if (pickerRef.value && !pickerRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

function clear() {
  selectedDate.value = ''
  selectedHour.value = 0
  selectedMinute.value = 0
  emit('update:modelValue', '')
  isOpen.value = false
}

watch(isOpen, (open) => {
  if (open) {
    document.addEventListener('click', handleClickOutside)
  } else {
    document.removeEventListener('click', handleClickOutside)
  }
})
</script>

<template>
  <div ref="pickerRef" class="relative">
    <button
      type="button"
      :class="cn(
        'flex items-center gap-2 border-input h-8 min-w-[180px] rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs',
        'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none',
        props.class
      )"
      @click.stop="isOpen = !isOpen"
    >
      <Calendar class="h-4 w-4 text-gray-400" />
      <span :class="displayValue ? 'text-gray-900' : 'text-gray-400'">
        {{ displayValue || placeholder || 'Select date & time' }}
      </span>
    </button>

    <div
      v-if="isOpen"
      class="absolute top-full left-0 mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 min-w-[280px]"
    >
      <!-- Date picker -->
      <div class="mb-3">
        <label class="text-xs text-gray-500 mb-1 block">Date</label>
        <input
          type="date"
          :value="selectedDate"
          class="w-full h-9 px-3 border border-gray-200 rounded-md text-sm"
          @input="handleDateChange"
        />
      </div>

      <!-- Time picker -->
      <div>
        <label class="text-xs text-gray-500 mb-1 block flex items-center gap-1">
          <Clock class="h-3 w-3" />
          Time (24h)
        </label>
        <div class="flex items-center gap-2">
          <!-- Hour -->
          <div class="flex flex-col items-center">
            <button
              type="button"
              class="p-1 hover:bg-gray-100 rounded"
              @click="adjustHour(1)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
              </svg>
            </button>
            <input
              type="number"
              :value="selectedHour"
              min="0"
              max="23"
              class="w-12 h-10 text-center text-lg font-mono border border-gray-200 rounded-md"
              @input="setHour(Math.max(0, Math.min(23, parseInt(($event.target as HTMLInputElement).value) || 0)))"
            />
            <button
              type="button"
              class="p-1 hover:bg-gray-100 rounded"
              @click="adjustHour(-1)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <span class="text-2xl font-mono text-gray-400">:</span>

          <!-- Minute -->
          <div class="flex flex-col items-center">
            <button
              type="button"
              class="p-1 hover:bg-gray-100 rounded"
              @click="adjustMinute(1)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
              </svg>
            </button>
            <input
              type="number"
              :value="String(selectedMinute).padStart(2, '0')"
              min="0"
              max="59"
              class="w-12 h-10 text-center text-lg font-mono border border-gray-200 rounded-md"
              @input="setMinute(Math.max(0, Math.min(59, parseInt(($event.target as HTMLInputElement).value) || 0)))"
            />
            <button
              type="button"
              class="p-1 hover:bg-gray-100 rounded"
              @click="adjustMinute(-1)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <!-- Quick minute buttons -->
          <div class="flex flex-wrap gap-1 ml-2">
            <button
              v-for="m in [0, 15, 30, 45]"
              :key="m"
              type="button"
              class="px-2 py-1 text-xs rounded hover:bg-gray-100 border border-gray-200"
              :class="selectedMinute === m ? 'bg-gray-100' : ''"
              @click="setMinute(m)"
            >
              :{{ String(m).padStart(2, '0') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
        <button
          type="button"
          class="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded"
          @click="clear"
        >
          Clear
        </button>
        <button
          type="button"
          class="px-3 py-1.5 text-sm bg-indigo-500 text-white rounded hover:bg-indigo-600"
          @click="isOpen = false"
        >
          Done
        </button>
      </div>
    </div>
  </div>
</template>
