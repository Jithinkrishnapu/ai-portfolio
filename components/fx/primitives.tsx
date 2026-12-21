'use client'

/** Ported from the portfolio repo's components/ui (Magic UI, React Bits and Uiverse patterns). */

import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { site } from '@/lib/site'

export const ease = [0.22, 1, 0.36, 1] as const

/** Magic UI Marquee */
export function Marquee({ children, reverse, duration = 40, className }: { children: ReactNode; reverse?: boolean; duration?: number; className?: string }) {
  return (
    <div
      style={{ ['--duration' as string]: `${duration}s`, ['--gap' as string]: '0.625rem' }}
      className={cn('group flex gap-(--gap) overflow-hidden mask-fade-x', className)}
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden={i === 1}
          inert={i === 1}
          className={cn(
            'flex shrink-0 gap-(--gap) animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]',
            reverse && '[animation-direction:reverse]',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}

/** Magic UI BorderBeam */
export function BorderBeam({ size = 160, duration = 9, delay = 0 }: { size?: number; duration?: number; delay?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]"
    >
      <div
        className="absolute aspect-square animate-border-beam bg-linear-to-l from-lime via-white to-transparent"
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          ['--duration' as string]: duration,
          animationDelay: `-${delay}s`,
        }}
      />
    </div>
  )
}

/** Magic UI AnimatedShinyText */
export function ShinyText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      style={{ ['--shimmer-width' as string]: '120px' }}
      className={cn(
        'animate-shimmer bg-linear-to-r from-transparent via-white/90 to-transparent bg-clip-text bg-no-repeat text-mist-muted/80 [background-size:var(--shimmer-width)_100%]',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** React Bits SpotlightCard */
export function SpotlightCard({ children, className, tint = '#a9fc03' }: { children: ReactNode; className?: string; tint?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        ref.current!.style.setProperty('--x', `${e.clientX - r.left}px`)
        ref.current!.style.setProperty('--y', `${e.clientY - r.top}px`)
      }}
      className={cn('group/spot relative overflow-hidden rounded-2xl card-surface', className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{ background: `radial-gradient(320px circle at var(--x) var(--y), ${tint}1f, transparent 55%)` }}
      />
      {children}
    </div>
  )
}

/** React Bits RotatingText */
export function RotatingWord({ words, className }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2600)
    return () => clearInterval(t)
  }, [words.length])
  return (
    <span className={cn('inline-grid justify-items-center align-bottom', className)}>
      {words.map((w, idx) => (
        <motion.span
          key={w}
          className="col-start-1 row-start-1 whitespace-nowrap"
          initial={false}
          animate={
            idx === i
              ? { opacity: 1, y: '0%', filter: 'blur(0px)' }
              : { opacity: 0, y: idx === (i - 1 + words.length) % words.length ? '-60%' : '60%', filter: 'blur(8px)' }
          }
          transition={{ duration: 0.6, ease }}
          aria-hidden={idx !== 0}
        >
          {w}
        </motion.span>
      ))}
    </span>
  )
}

/** Aceternity / React Bits Aurora */
export function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div
        className="absolute -inset-[10px] animate-aurora opacity-40 blur-[60px] will-change-transform [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(100deg,#07080a 0%,#07080a 7%,transparent 10%,transparent 12%,#07080a 16%),repeating-linear-gradient(100deg,#a9fc03 10%,#2f6b00 15%,#c6ff4d 20%,#0f3d2e 25%,#7bc100 30%)',
          backgroundSize: '300%, 200%',
        }}
      />
    </div>
  )
}

/** Magic UI Meteors */
export function Meteors({ number = 10 }: { number?: number }) {
  const [meteors, setMeteors] = useState<{ left: string; delay: string; dur: string }[]>([])
  useEffect(() => {
    setMeteors(
      Array.from({ length: number }, () => ({
        left: `${Math.floor(Math.random() * 110)}%`,
        delay: `${(Math.random() * 6).toFixed(2)}s`,
        dur: `${Math.floor(Math.random() * 6 + 4)}s`,
      })),
    )
  }, [number])
  return meteors.map((m, i) => (
    <span
      key={i}
      aria-hidden
      style={{ top: '-5%', left: m.left, animationDelay: m.delay, animationDuration: m.dur }}
      className="pointer-events-none absolute size-0.5 rotate-[215deg] animate-meteor rounded-full bg-lime before:absolute before:top-1/2 before:h-px before:w-[60px] before:-translate-y-1/2 before:bg-linear-to-r before:from-lime/70 before:to-transparent"
    />
  ))
}

/** React Bits ClickSpark */
export function ClickSpark() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const sparks: { x: number; y: number; a: number; t: number }[] = []
    let raf = 0
    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio
      canvas.height = window.innerHeight * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }
    resize()
    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        const p = Math.max(0, (now - s.t) / 450)
        if (p >= 1) {
          sparks.splice(i, 1)
          continue
        }
        const e = 1 - Math.pow(1 - p, 3)
        const d = e * 22
        const len = 9 * (1 - e)
        ctx.strokeStyle = `rgba(169,252,3,${1 - p})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(s.x + d * Math.cos(s.a), s.y + d * Math.sin(s.a))
        ctx.lineTo(s.x + (d + len) * Math.cos(s.a), s.y + (d + len) * Math.sin(s.a))
        ctx.stroke()
      }
      raf = sparks.length ? requestAnimationFrame(draw) : 0
    }
    const onClick = (e: MouseEvent) => {
      // Enter/Space "clicks" have no pointer position.
      if (!e.detail || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const t = performance.now()
      for (let i = 0; i < 8; i++) sparks.push({ x: e.clientX, y: e.clientY, a: (Math.PI * 2 * i) / 8, t })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    window.addEventListener('click', onClick)
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[80] h-screen w-screen" />
}

export function LocalTime() {
  const [t, setT] = useState('--:--')
  useEffect(() => {
    const f = () =>
      setT(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone }).format(new Date()))
    f()
    const id = setInterval(f, 15_000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabular-nums">{t}</span>
}
