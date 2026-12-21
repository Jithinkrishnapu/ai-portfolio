'use client'

import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Check, Copy, Command, CornerDownRight, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getAnswer, type Answer, type HistoryItem } from '@/lib/chat-rules'
import { site, type Project } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Aurora, ClickSpark, Marquee, RotatingWord, ShinyText, SpotlightCard, ease } from '@/components/fx/primitives'
import { AnswerBlock } from './blocks'
import { Composer, commands, type ComposerHandle } from './composer'
import { Presence, type Mood } from './presence'
import { ProjectSheet } from './project-sheet'
import { RichText, revealTime } from './rich-text'

type Turn = {
  id: string
  question: string
  status: 'thinking' | 'done' | 'stopped' | 'error'
  answer?: Answer
  /** Restored turns appear at once instead of replaying their reveal. */
  restored?: boolean
}

const STORE = 'jk-chat'
const starters = ['work', 'codenzic', 'journey', 'contact'].map((c) => commands.find((x) => x.cmd === c)!)
const more = [
  'Tell me about TyreSelect', 'Who are you?', "What's your tech stack?", 'Where are you based?',
  'What did you do at Mykare?', 'Tell me about InstaKare', 'Can we work together?', 'Tell me about the ERP platform',
]

export function ChatApp() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [project, setProject] = useState<Project | null>(null)
  const [sheet, setSheet] = useState(false)
  const [away, setAway] = useState(false)
  const composer = useRef<ComposerHandle>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const thread = useRef<HTMLDivElement>(null)
  const abort = useRef<AbortController | null>(null)
  const loaded = useRef(false)

  const last = turns.at(-1)
  const busy = last?.status === 'thinking'
  const empty = turns.length === 0
  const mood: Mood = busy ? 'thinking' : listening ? 'listening' : speaking ? 'speaking' : 'idle'

  // Keep the conversation when a visitor opens a project page and comes back.
  useEffect(() => {
    try {
      const saved: Turn[] = JSON.parse(sessionStorage.getItem(STORE) ?? '[]')
      if (saved.length) setTurns(saved.map((t) => ({ ...t, restored: true })))
    } catch {}
    loaded.current = true
    if (window.matchMedia('(pointer: fine)').matches && window.self === window.top) composer.current?.focus()
    return () => abort.current?.abort()
  }, [])

  useEffect(() => {
    if (!loaded.current || busy) return
    try {
      sessionStorage.setItem(STORE, JSON.stringify(turns))
    } catch {}
  }, [turns, busy])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        composer.current?.openMenu()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const run = useCallback(async (id: string, question: string, previous: Turn[]) => {
    const ctrl = new AbortController()
    abort.current = ctrl
    const patch = (p: Partial<Turn>) => setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...p } : t)))
    const history: HistoryItem[] = previous.flatMap((t) =>
      t.answer ? [{ role: 'user' as const, text: t.question }, { role: 'assistant' as const, text: t.answer.text }] : [],
    )
    try {
      // A short beat, so the orb's flight to the new answer can be seen.
      const [answer] = await Promise.all([getAnswer(question, history, ctrl.signal), new Promise((r) => setTimeout(r, 750))])
      if (ctrl.signal.aborted) return
      patch({ status: 'done', answer })
      setSpeaking(true)
      setTimeout(() => setSpeaking(false), revealTime(answer.text) * 1000)
    } catch {
      if (!ctrl.signal.aborted) patch({ status: 'error' })
    }
  }, [])

  const ask = useCallback(
    (question: string) => {
      if (busy) return
      const id = `${Date.now().toString(36)}${turns.length}`
      setSheet(false)
      setTurns([...turns, { id, question, status: 'thinking' }])
      run(id, question, turns)
    },
    [busy, run, turns],
  )

  const retry = (turn: Turn) => {
    const previous = turns.filter((t) => t.id !== turn.id)
    setTurns([...previous, { id: turn.id, question: turn.question, status: 'thinking' }])
    run(turn.id, turn.question, previous)
  }

  const stop = () => {
    abort.current?.abort()
    setTurns((all) => all.map((t) => (t.status === 'thinking' ? { ...t, status: 'stopped' } : t)))
  }

  const reset = () => {
    abort.current?.abort()
    setTurns([])
    setAway(false)
    setSpeaking(false)
    composer.current?.focus()
  }

  const toEnd = (behavior: ScrollBehavior = 'smooth') => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior })

  const measure = useCallback(() => {
    const el = scroller.current
    if (el) setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 120)
  }, [])

  // Answers grow after they arrive, so watch the thread as well as scrolling.
  useEffect(() => {
    if (empty || !thread.current) return
    const ro = new ResizeObserver(measure)
    ro.observe(thread.current)
    return () => ro.disconnect()
  }, [empty, measure])

  // The newest turn is at least one screen tall, so this parks the question at the top.
  const lastId = last?.id
  useEffect(() => {
    if (!lastId) return
    // Not scrollIntoView: that also scrolls the page shell and can push the header off screen.
    const f = requestAnimationFrame(() => {
      const turn = document.getElementById(`turn-${lastId}`)
      if (turn) scroller.current?.scrollTo({ top: turn.offsetTop - (thread.current?.offsetTop ?? 0), behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(f)
  }, [lastId])

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate flex h-dvh flex-col overflow-clip">
        <motion.div aria-hidden animate={{ opacity: empty ? 1 : 0.35 }} transition={{ duration: 1.2 }} className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
          <Aurora className="opacity-70" />
        </motion.div>

        <header className="z-20 flex shrink-0 items-center justify-between gap-4 px-4 py-4 embed:hidden sm:px-6">
          <a href={site.url} className="flex items-center gap-2.5 rounded-full font-semibold tracking-tight text-white">
            <span className="grid size-8 place-items-center rounded-full bg-lime text-[13px] font-bold text-black">JK</span>
            <span>Jithin Krishna</span>
          </a>
          <div className="flex items-center gap-2">
            <button
              onClick={() => composer.current?.openMenu()}
              aria-label="Open shortcuts"
              className="hidden h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-xs text-mist-muted transition hover:border-white/20 hover:text-white sm:flex"
            >
              <Command className="size-3.5" />
              <kbd className="font-mono">K</kbd>
            </button>
            <a href={site.url} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-medium text-black transition hover:bg-lime">
              Portfolio <ArrowUpRight className="size-4" />
            </a>
          </div>
        </header>

        <main className={cn('flex min-h-0 flex-1 flex-col', empty ? 'overflow-y-auto overflow-x-hidden' : 'overflow-clip')}>
          {empty ? (
            <Hero mood={mood} />
          ) : (
            <motion.div
              layoutScroll
              ref={scroller}
              role="log"
              aria-label="Conversation"
              aria-busy={busy}
              onScroll={measure}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain [container-type:size] [mask-image:linear-gradient(to_bottom,transparent,#000_20px,#000_calc(100%-28px),transparent)]"
            >
              <div ref={thread} className="mx-auto max-w-3xl px-4 sm:px-6">
                {turns.map((t) => (
                  <TurnView
                    key={t.id}
                    turn={t}
                    latest={t.id === lastId}
                    mood={mood}
                    onAsk={ask}
                    onRetry={() => retry(t)}
                    onOpenProject={(p) => {
                      setProject(p)
                      setSheet(true)
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          <motion.div
            layout="position"
            layoutDependency={empty}
            transition={{ duration: 0.7, ease }}
            className="relative z-10 mx-auto w-full max-w-3xl shrink-0 px-4 pb-4 sm:px-6 embed:px-3 embed:pb-3"
          >
            <AnimatePresence>
              {away && !empty && (
                <motion.button
                  initial={{ opacity: 0, y: 10, x: '-50%' }}
                  animate={{ opacity: 1, y: 0, x: '-50%' }}
                  exit={{ opacity: 0, y: 10, x: '-50%' }}
                  onClick={() => toEnd()}
                  aria-label="Scroll to the end"
                  className="absolute -top-14 left-1/2 grid size-10 place-items-center rounded-full border border-white/10 bg-ink-800/90 text-mist shadow-xl backdrop-blur-xl transition-colors hover:text-lime"
                >
                  <ArrowDown className="size-4" />
                </motion.button>
              )}
            </AnimatePresence>
            <Composer ref={composer} busy={busy} canReset={!empty} menuBelow={empty} onSend={ask} onStop={stop} onReset={reset} onListening={setListening} />
          </motion.div>

          {empty && <Starters onAsk={ask} />}
        </main>

        <ProjectSheet project={project} open={sheet} onClose={() => setSheet(false)} onAsk={ask} />
        <ClickSpark />
      </div>
    </MotionConfig>
  )
}

function Hero({ mood }: { mood: Mood }) {
  return (
    <div className="flex flex-1 shrink-0 flex-col items-center justify-end px-4 pb-8 pt-2 text-center embed:pb-5">
      <Presence mood={mood} className="size-44 embed:size-28 [@media(max-height:760px)]:size-32" />
      <motion.h1
        initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, delay: 0.1, ease }}
        className="mt-4 text-[clamp(2.4rem,6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-white embed:mt-2 embed:text-[2rem]"
      >
        Ask me about
        <RotatingWord words={['my work', 'Codenzic', 'automation', 'my journey']} className="font-serif font-normal italic tracking-[-0.02em] text-lime grid!" />
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease }}
        className="mt-4 max-w-md text-pretty text-mist-muted sm:text-lg embed:hidden"
      >
        I&apos;m Jithin&apos;s AI. I answer from his real projects, stack and career.
      </motion.p>
    </div>
  )
}

function Starters({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="flex-1 shrink-0 pt-2">
      <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2.5 px-4 sm:px-6 md:grid-cols-4 embed:gap-2 embed:px-3">
        {starters.map((s, i) => (
          <motion.button
            key={s.cmd}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 + i * 0.07, ease }}
            onClick={() => onAsk(s.ask)}
            className="group rounded-2xl text-left"
          >
            <SpotlightCard className="flex h-full flex-col gap-5 p-4 transition-colors duration-300 group-hover:border-lime/25 embed:gap-2 embed:p-3">
              <s.icon className="size-[18px] text-lime transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:scale-110" />
              <span className="text-sm font-medium leading-snug text-white">{s.ask}</span>
            </SpotlightCard>
          </motion.button>
        ))}
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }} className="mx-auto mt-5 max-w-3xl pb-6 embed:hidden">
        <Marquee duration={45}>
          {more.map((q) => (
            <button key={q} onClick={() => onAsk(q)} className="whitespace-nowrap rounded-full border border-white/[0.07] px-4 py-2 text-[13px] text-mist-muted transition hover:border-lime/35 hover:text-white">
              {q}
            </button>
          ))}
        </Marquee>
      </motion.div>
    </div>
  )
}

function TurnView({
  turn,
  latest,
  mood,
  onAsk,
  onRetry,
  onOpenProject,
}: {
  turn: Turn
  latest: boolean
  mood: Mood
  onAsk: (q: string) => void
  onRetry: () => void
  onOpenProject: (p: Project) => void
}) {
  const { answer, status } = turn
  const animate = !turn.restored
  const [ready, setReady] = useState(!animate)

  // Text lands first, then its section, then the follow-ups.
  useEffect(() => {
    if (!answer || ready) return
    const t = setTimeout(() => setReady(true), Math.min(revealTime(answer.text) * 700, 1500))
    return () => clearTimeout(t)
  }, [answer, ready])

  return (
    <article id={`turn-${turn.id}`} className={cn('pb-10 pt-6', latest && 'min-h-[100cqh]')}>
      <motion.div
        initial={animate ? { opacity: 0, y: 24, scale: 0.96 } : false}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease }}
        className="ml-auto w-fit max-w-[85%] origin-bottom-right whitespace-pre-wrap break-words rounded-3xl rounded-br-lg border border-lime/20 bg-lime/[0.09] px-4.5 py-2.5 text-[15px] leading-relaxed text-white"
      >
        {turn.question}
      </motion.div>

      <div className="mt-6 sm:flex sm:gap-4 embed:block">
        <div className="mb-2 h-12 w-12 shrink-0 sm:-ml-1 sm:-mt-2.5">
          {latest ? (
            <Presence mood={mood} className="size-12" />
          ) : (
            <span aria-hidden className="m-2 grid size-8 place-items-center rounded-full border border-white/10 bg-ink-800 text-[11px] font-bold text-mist-muted">JK</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {status === 'thinking' && <ShinyText className="text-[15px]">Thinking it through…</ShinyText>}
          {(status === 'error' || status === 'stopped') && (
            <div>
              <p className="text-[15px] text-mist">
                {status === 'stopped' ? 'Stopped.' : "I couldn't get an answer for that one. Try again, or pick a topic below."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Chip onClick={onRetry} icon={RotateCcw}>Try again</Chip>
                {latest && ['Show me your work', 'How do I reach you?'].map((q) => <Chip key={q} onClick={() => onAsk(q)}>{q}</Chip>)}
              </div>
            </div>
          )}
          {answer && (
            <>
              <RichText text={answer.text} animate={animate} />
              {ready && (
                <>
                  {answer.block && <AnswerBlock block={answer.block} projectId={answer.projectId} onOpenProject={onOpenProject} />}
                  <motion.div
                    initial={animate ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.45, duration: 0.5 }}
                    className="mt-5 flex flex-wrap items-center gap-2"
                  >
                    <CopyButton text={answer.text} />
                    {latest && answer.followUps.map((q) => <Chip key={q} onClick={() => onAsk(q)}>{q}</Chip>)}
                  </motion.div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function Chip({ children, onClick, icon: Icon = CornerDownRight }: { children: string; onClick: () => void; icon?: typeof CornerDownRight }) {
  return (
    <button onClick={onClick} className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-[13px] text-mist transition hover:border-lime/40 hover:bg-lime/[0.07] hover:text-white">
      <Icon className="size-3.5 text-mist-dim transition group-hover:text-lime" />
      {children}
    </button>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      aria-label={copied ? 'Copied' : 'Copy answer'}
      title="Copy answer"
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      }}
      className="grid size-10 place-items-center rounded-full text-mist-dim transition hover:bg-white/[0.07] hover:text-white"
    >
      {copied ? <Check className="size-4 text-lime" /> : <Copy className="size-4" />}
    </button>
  )
}
