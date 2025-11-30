interface ActiveTimer {
  id: number
  taskId: number
  startTime: Date
  description: string | null
  task: {
    id: number
    title: string
  } | null
}

export function useTimer() {
  const activeTimer = useState<ActiveTimer | null>('active-timer', () => null)
  const elapsed = useState('timer-elapsed', () => 0)
  let intervalId: ReturnType<typeof setInterval> | null = null

  function startInterval() {
    if (!import.meta.client) return
    if (intervalId) clearInterval(intervalId)

    intervalId = setInterval(() => {
      if (activeTimer.value) {
        const start = new Date(activeTimer.value.startTime).getTime()
        elapsed.value = Math.floor((Date.now() - start) / 1000)
      }
    }, 1000)
  }

  function stopInterval() {
    if (!import.meta.client) return
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  async function fetchActiveTimer() {
    const data = await $fetch<ActiveTimer | null>('/api/time-entries/active')
    activeTimer.value = data

    if (data) {
      const start = new Date(data.startTime).getTime()
      elapsed.value = Math.floor((Date.now() - start) / 1000)
      if (import.meta.client) {
        startInterval()
      }
    } else {
      elapsed.value = 0
      stopInterval()
    }
  }

  async function startTimer(taskId: number, description?: string) {
    const entry = await $fetch<ActiveTimer>('/api/time-entries', {
      method: 'POST',
      body: { taskId, description }
    })

    // Fetch again to get the task relation
    await fetchActiveTimer()
    return entry
  }

  async function stopTimer() {
    if (!activeTimer.value) return

    const endTime = new Date()
    const startTime = new Date(activeTimer.value.startTime)
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)

    await $fetch(`/api/time-entries/${activeTimer.value.id}`, {
      method: 'PUT',
      body: { endTime, duration }
    })

    activeTimer.value = null
    elapsed.value = 0
    stopInterval()
  }

  function formatTime(seconds: number): string {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60

    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    }
    return `${m}:${String(s).padStart(2, '0')}`
  }

  return {
    activeTimer,
    elapsed,
    fetchActiveTimer,
    startTimer,
    stopTimer,
    formatTime
  }
}
