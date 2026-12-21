'use client'

/** Prompt box: rotating placeholder (Aceternity), slash menu (Linear / Notion pattern), voice input. */

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, Building2, Globe2, Layers, Mail, Mic, Route, Square, SquarePen, User, FolderKanban } from 'lucide-react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { BorderBeam, ease } from '@/components/fx/primitives'
import { cn } from '@/lib/utils'

export const commands = [
  { cmd: 'work', label: "Products I've built", ask: 'Show me your work', icon: FolderKanban },
  { cmd: 'stack', label: 'Languages, frameworks, tools', ask: "What's your tech stack?", icon: Layers },
  { cmd: 'journey', label: 'Career path so far', ask: 'What was your path here?', icon: Route },
  { cmd: 'codenzic', label: 'The company I co-founded', ask: 'What is Codenzic?', icon: Building2 },
  { cmd: 'about', label: 'Who I am', ask: 'Who are you?', icon: User },
  { cmd: 'where', label: 'Where I am right now', ask: 'Where are you based?', icon: Globe2 },
  { cmd: 'contact', label: 'Email, WhatsApp, LinkedIn', ask: 'How do I reach you?', icon: Mail },
]

const placeholders = ['Ask what I’ve built…', 'Ask how we could work together…', 'Ask what Codenzic does…', 'Type / for shortcuts…']

export type ComposerHandle = { focus: () => void; openMenu: () => void }

type Recognition = {
  lang: string
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
}

export function Composer({
  ref,
  busy,
  canReset,
  menuBelow,
  onSend,
  onStop,
  onReset,
  onListening,
}: {
  ref: Ref<ComposerHandle>
  busy: boolean
  canReset: boolean
  menuBelow: boolean
  onSend: (text: string) => void
  onStop: () => void
  onReset: () => void
  onListening: (v: boolean) => void
}) {
  const [value, setValue] = useState('')
  const [idx, setIdx] = useState(0)
  const [ph, setPh] = useState(0)
  const [closed, setClosed] = useState(false)
  const [canListen, setCanListen] = useState(false)
  const [listening, setListening] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const rec = useRef<Recognition | null>(null)

  useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus(),
    openMenu: () => {
      setValue('/')
      setClosed(false)
      input.current?.focus()
    },
  }))

  useEffect(() => {
    setCanListen('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    const t = setInterval(() => setPh((n) => (n + 1) % placeholders.length), 3400)
    return () => {
      clearInterval(t)
      rec.current?.stop()
    }
  }, [])

  // Grow with the text, up to about six lines.
  useEffect(() => {
    const el = input.current!
    el.style.height = '0px'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value])

  const matches = value.startsWith('/') ? commands.filter((c) => c.cmd.startsWith(value.slice(1).toLowerCase())) : []
  const menu = matches.length > 0 && !closed
  const active = Math.min(idx, matches.length - 1)

  const send = (text: string) => {
    if (!text.trim() || busy) return
    rec.current?.stop()
    onSend(text.trim())
    setValue('')
  }

  const toggleVoice = () => {
    if (listening) return rec.current?.stop()
    const w = window as unknown as Record<string, new () => Recognition>
    const r = new (w.SpeechRecognition ?? w.webkitSpeechRecognition)()
    r.lang = navigator.language
    r.interimResults = true
    r.onresult = (e) => setValue(Array.from(e.results, (x) => x[0].transcript).join(''))
    r.onend = r.onerror = () => {
      setListening(false)
      onListening(false)
      input.current?.focus()
    }
    rec.current = r
    r.start()
    setListening(true)
    onListening(true)
  }

  return (
    <div className="relative">
      <AnimatePresence>
        {menu && (
          <motion.ul
            id="commands"
            role="listbox"
            aria-label="Shortcuts"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease }}
            className={cn(
              'absolute inset-x-0 z-30 max-h-[19rem] overflow-y-auto rounded-2xl border border-white/10 bg-ink-900/95 p-1.5 text-left shadow-[0_30px_80px_-20px_#000] backdrop-blur-xl',
              menuBelow ? 'top-full mt-2 origin-top embed:max-h-44' : 'bottom-full mb-2 origin-bottom',
            )}
          >
            {matches.map((c, i) => (
              <li
                key={c.cmd}
                id={`cmd-${c.cmd}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setIdx(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => send(c.ask)}
                className={cn('relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm', i === active ? 'text-white' : 'text-mist-muted')}
              >
                {i === active && <motion.span layoutId="cmd-hl" transition={{ duration: 0.15 }} className="absolute inset-0 rounded-xl bg-white/[0.07]" />}
                <c.icon className={cn('relative size-4', i === active && 'text-lime')} />
                <span className="relative font-mono">/{c.cmd}</span>
                <span className="relative ml-auto truncate text-xs text-mist-dim">{c.label}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(value)
        }}
        onClick={() => input.current?.focus()}
        className={cn(
          'relative cursor-text rounded-[1.6rem] border border-white/10 bg-ink-850/90 p-2 text-left shadow-[0_24px_60px_-24px_#000] backdrop-blur-xl transition-[border-color,box-shadow] duration-300',
          'focus-within:border-lime/35 focus-within:shadow-[0_0_50px_-14px_rgba(169,252,3,0.45),0_24px_60px_-24px_#000]',
        )}
      >
        <BorderBeam size={130} duration={busy ? 3 : 10} />
        <div className="relative px-3 pt-2.5">
          <textarea
            ref={input}
            rows={1}
            value={value}
            maxLength={1000}
            onChange={(e) => {
              setValue(e.target.value)
              setIdx(0)
              setClosed(false)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (menu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault()
                setIdx((active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
              } else if (menu && e.key === 'Escape') {
                setClosed(true)
              } else if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(menu ? matches[active].ask : value)
              }
            }}
            role="combobox"
            aria-label="Ask Jithin's AI a question"
            aria-expanded={menu}
            aria-controls="commands"
            aria-activedescendant={menu ? `cmd-${matches[active].cmd}` : undefined}
            className="block max-h-40 w-full resize-none bg-transparent text-base leading-6 text-white outline-none"
          />
          {!value && (
            <div aria-hidden className="pointer-events-none absolute inset-x-3 top-2.5 h-6 overflow-hidden text-base leading-6 text-mist-dim">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={listening ? 'mic' : ph}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="block truncate"
                >
                  {listening ? 'Listening…' : placeholders[ph]}
                </motion.span>
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1">
          <ToolButton label="Shortcuts" onClick={() => { setValue('/'); setClosed(false) }}>
            <span className="font-mono text-base leading-none">/</span>
          </ToolButton>
          {canListen && (
            <ToolButton label={listening ? 'Stop listening' : 'Speak your question'} onClick={toggleVoice} active={listening}>
              {listening ? (
                <span className="flex h-4 items-center gap-0.5">
                  {[0, 1, 2, 3].map((i) => <span key={i} className="h-full w-0.5 animate-bar rounded-full bg-black" style={{ animationDelay: `${i * -0.23}s` }} />)}
                </span>
              ) : (
                <Mic className="size-4" />
              )}
            </ToolButton>
          )}
          {canReset && (
            <ToolButton label="New chat" onClick={onReset}>
              <SquarePen className="size-4" />
            </ToolButton>
          )}
          <button
            type={busy ? 'button' : 'submit'}
            onClick={busy ? onStop : undefined}
            disabled={!busy && !value.trim()}
            aria-label={busy ? 'Stop' : 'Send'}
            className={cn(
              'ml-auto grid size-10 place-items-center rounded-full transition duration-300 active:scale-95',
              busy || value.trim() ? 'bg-lime text-black shadow-[0_6px_24px_-6px_rgba(169,252,3,0.7)] hover:bg-lime-soft' : 'bg-white/[0.06] text-mist-dim',
            )}
          >
            {busy ? <Square className="size-3.5 fill-current" /> : <ArrowUp className="size-[18px]" strokeWidth={2.5} />}
          </button>
        </div>
      </form>
    </div>
  )
}

function ToolButton({ label, active, onClick, children }: { label: string; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn('grid size-10 place-items-center rounded-full transition', active ? 'bg-lime text-black' : 'text-mist-muted hover:bg-white/[0.07] hover:text-white')}
    >
      {children}
    </button>
  )
}
