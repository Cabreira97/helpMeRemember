'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Pause, Square, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { startPomodoroSession, completePomodoroSession, abandonPomodoroSession } from '@/lib/actions/pomodoro'
import type { Task } from '@/lib/db/schema'

interface PomodoroTimerProps {
  tasks: Task[]
}

type Phase = 'focus' | 'shortBreak' | 'longBreak'

const PHASES: Record<Phase, { label: string; color: string }> = {
  focus: { label: '🍅 Foco', color: 'text-red-400' },
  shortBreak: { label: '☕ Pausa Curta', color: 'text-green-400' },
  longBreak: { label: '🛋️ Pausa Longa', color: 'text-blue-400' },
}

export function PomodoroTimer({ tasks }: PomodoroTimerProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null)
  const [focusDuration, setFocusDuration] = useState(25)
  const [shortBreak, setShortBreak] = useState(5)
  const [longBreak, setLongBreak] = useState(15)
  const [phase, setPhase] = useState<Phase>('focus')
  const [secondsLeft, setSecondsLeft] = useState(focusDuration * 60)
  const [running, setRunning] = useState(false)
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const totalSeconds = (
    phase === 'focus' ? focusDuration : phase === 'shortBreak' ? shortBreak : longBreak
  ) * 60

  function formatTime(s: number) {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const handlePhaseComplete = useCallback(async () => {
    setRunning(false)
    if (intervalRef.current) clearInterval(intervalRef.current)

    if (phase === 'focus') {
      if (sessionId) {
        await completePomodoroSession(sessionId)
        setSessionId(null)
      }
      const newCount = completedPomodoros + 1
      setCompletedPomodoros(newCount)

      if (newCount % 4 === 0) {
        setPhase('longBreak')
        setSecondsLeft(longBreak * 60)
      } else {
        setPhase('shortBreak')
        setSecondsLeft(shortBreak * 60)
      }
    } else {
      setPhase('focus')
      setSecondsLeft(focusDuration * 60)
    }
  }, [phase, sessionId, completedPomodoros, longBreak, shortBreak, focusDuration])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handlePhaseComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running, handlePhaseComplete])

  async function handleStart() {
    if (phase === 'focus' && !sessionId) {
      const result = await startPomodoroSession(selectedTaskId, focusDuration)
      if (result.success && result.pomodoro) {
        setSessionId(result.pomodoro.id)
      }
    }
    setRunning(true)
  }

  async function handleStop() {
    setRunning(false)
    if (sessionId) {
      await abandonPomodoroSession(sessionId)
      setSessionId(null)
    }
    setSecondsLeft(focusDuration * 60)
    setPhase('focus')
  }

  function handleReset() {
    setRunning(false)
    setSecondsLeft(
      (phase === 'focus' ? focusDuration : phase === 'shortBreak' ? shortBreak : longBreak) * 60
    )
  }

  const phaseConfig = PHASES[phase]

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className={`mb-2 text-sm font-medium ${phaseConfig.color}`}>{phaseConfig.label}</p>

        <div className="my-6">
          <span className="text-7xl font-bold tabular-nums text-slate-100">
            {formatTime(secondsLeft)}
          </span>
        </div>

        <Progress value={totalSeconds - secondsLeft} max={totalSeconds} className="mb-6" />

        <div className="flex justify-center gap-3">
          {!running ? (
            <Button size="lg" onClick={handleStart}>
              <Play className="size-5" />
              {secondsLeft === totalSeconds ? 'Iniciar' : 'Retomar'}
            </Button>
          ) : (
            <Button size="lg" variant="outline" onClick={() => setRunning(false)}>
              <Pause className="size-5" />
              Pausar
            </Button>
          )}

          <Button variant="ghost" size="lg" onClick={handleReset}>
            <RotateCcw className="size-5" />
          </Button>

          {running && (
            <Button variant="danger" size="lg" onClick={handleStop}>
              <Square className="size-5" />
            </Button>
          )}
        </div>

        <p className="mt-4 text-sm text-slate-500">
          🍅 × {completedPomodoros} completados nesta sessão
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
        <h3 className="text-sm font-semibold text-slate-300">Configurações</h3>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Tarefa (opcional)</label>
          <Select
            value={selectedTaskId?.toString() ?? ''}
            onChange={(e) => setSelectedTaskId(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Sem tarefa vinculada</option>
            {tasks
              .filter((t) => t.status !== 'concluida' && t.status !== 'cancelada')
              .map((task) => (
                <option key={task.id} value={task.id}>
                  #{task.id} — {task.title}
                </option>
              ))}
          </Select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Foco (min)', value: focusDuration, set: setFocusDuration },
            { label: 'Pausa curta', value: shortBreak, set: setShortBreak },
            { label: 'Pausa longa', value: longBreak, set: setLongBreak },
          ].map(({ label, value, set }) => (
            <div key={label}>
              <label className="block text-xs text-slate-400 mb-1">{label}</label>
              <Select
                value={value.toString()}
                onChange={(e) => {
                  set(Number(e.target.value))
                  if (!running) setSecondsLeft(Number(e.target.value) * 60)
                }}
                disabled={running}
              >
                {[5, 10, 15, 20, 25, 30, 40, 45, 50, 60].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
