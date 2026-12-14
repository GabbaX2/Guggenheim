import { useEffect, useState } from 'react'
import { DAYS, parseTimeRange, type DayName } from '@/lib/schedule'

export interface LiveClock {
  now: Date
  todayDayName: DayName | null
  nowMinutes: number
}

export interface LiveLessonState {
  isLive: boolean
  progress: number
  remainingMinutes: number
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : -1
}

function computeClock(date: Date): LiveClock {
  const jsDay = date.getDay() // 0 Sun, 1 Mon .. 5 Fri, 6 Sat
  const todayDayName = jsDay >= 1 && jsDay <= 5 ? DAYS[jsDay - 1] : null
  const nowMinutes = date.getHours() * 60 + date.getMinutes()
  return { now: date, todayDayName, nowMinutes }
}

export function useLiveClock(intervalMs = 30_000): LiveClock {
  const [clock, setClock] = useState<LiveClock>(() => computeClock(new Date()))

  useEffect(() => {
    const update = () => setClock(computeClock(new Date()))
    const id = window.setInterval(update, intervalMs)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') update()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [intervalMs])

  return clock
}

export function getLessonLiveState(
  day: DayName,
  orario: string,
  clock: LiveClock
): LiveLessonState {
  if (!clock.todayDayName || day !== clock.todayDayName) {
    return { isLive: false, progress: 0, remainingMinutes: 0 }
  }
  const { start, end } = parseTimeRange(orario)
  const startMin = toMinutes(start)
  const endMin = toMinutes(end)
  if (startMin < 0 || endMin <= startMin) {
    return { isLive: false, progress: 0, remainingMinutes: 0 }
  }
  if (clock.nowMinutes >= startMin && clock.nowMinutes < endMin) {
    const duration = endMin - startMin
    const elapsed = clock.nowMinutes - startMin
    return {
      isLive: true,
      progress: Math.min(100, Math.max(0, Math.round((elapsed / duration) * 100))),
      remainingMinutes: endMin - clock.nowMinutes,
    }
  }
  return { isLive: false, progress: 0, remainingMinutes: 0 }
}
