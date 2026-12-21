'use client'

/** The sections an answer can drop into the conversation. */

import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Mail, MapPin, Maximize2 } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useState, type ReactNode } from 'react'
import data from '@/data/data.json'
import type { Block } from '@/lib/chat-rules'
import { projects, site, socials, tintFor, type Project } from '@/lib/site'
import { cn } from '@/lib/utils'
import { BorderBeam, LocalTime, Meteors, SpotlightCard, ease } from '@/components/fx/primitives'

const Globe = dynamic(() => import('@/components/fx/globe'), { ssr: false })

function Rise({ i = 0, className, children }: { i?: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: i * 0.06, ease }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Small app-window drawing used where a product has no screenshot. */
export function ProductVisual({ tint, large, className }: { tint: string; large?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn('relative overflow-hidden bg-dots', className)}>
      <div className="absolute -right-10 -top-16 size-48 rounded-full opacity-30 blur-[60px]" style={{ background: tint }} />
      <div className={cn('absolute inset-x-6 -bottom-3 top-6 flex flex-col overflow-hidden rounded-t-xl border border-white/10 bg-ink-900/85 transition-transform duration-500 group-hover:-translate-y-1.5', large && 'sm:inset-x-[14%] sm:top-12')}>
        <div className="flex gap-1 border-b border-white/5 px-3 py-2">
          {[0, 1, 2].map((k) => <span key={k} className="size-1.5 rounded-full bg-white/15" />)}
        </div>
        <div className="flex min-h-0 flex-1">
          {large && (
            <div className="hidden w-1/4 space-y-3 border-r border-white/5 p-5 sm:block">
              <div className="mb-6 size-6 rounded-lg" style={{ background: tint }} />
              {[80, 64, 72, 52, 60].map((w, k) => <div key={k} className="h-2.5 rounded-full bg-white/[0.07]" style={{ width: `${w}%` }} />)}
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            {large && (
              <div className="hidden grid-cols-3 gap-3 p-5 pb-2 sm:grid">
                {[0, 1, 2].map((k) => (
                  <div key={k} className="space-y-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                    <div className="h-2 w-1/2 rounded-full bg-white/[0.08]" />
                    <div className="h-3.5 w-3/4 rounded-full bg-white/[0.16]" />
                  </div>
                ))}
              </div>
            )}
            <div className={cn('flex flex-1 items-end gap-1.5 px-3 pt-3', large && 'sm:gap-3 sm:px-5')}>
              {[40, 62, 48, 78, 58, 94, 72].map((h, k) => (
                <div key={k} className="relative flex-1 self-stretch">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.8, delay: 0.2 + k * 0.05, ease }}
                    className="absolute inset-x-0 bottom-0 rounded-t-sm"
                    style={{ background: k === 5 ? tint : 'rgb(255 255 255 / 0.08)' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Projects({ focusId, onOpen }: { focusId?: string; onOpen: (p: Project) => void }) {
  const list = focusId ? projects.filter((p) => p.id === focusId) : projects
  return (
    <div className="grid gap-3 @lg:grid-cols-2">
      {list.map((p, i) => {
        const wide = i === 0 || i === list.length - 1
        const tint = tintFor(p.id)
        return (
          <Rise key={p.id} i={i} className={cn(wide && '@lg:col-span-2')}>
            <button onClick={() => onOpen(p)} className="group block h-full w-full rounded-2xl text-left">
              <SpotlightCard tint={tint} className={cn('flex h-full flex-col transition-colors duration-300 group-hover:border-white/15', wide && '@lg:grid @lg:grid-cols-[1.15fr_1fr]')}>
                <div className="relative flex flex-1 flex-col p-5">
                  <div className="mb-3 flex items-center justify-between eyebrow">
                    <span style={{ color: tint }}>{p.tag}</span>
                    <Maximize2 className="size-3.5 text-mist-dim transition group-hover:text-white" />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-white">{p.name}</h3>
                  <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-mist-muted">{p.description}</p>
                  <p className="mt-auto pt-4 text-xs text-mist-dim">{p.company}</p>
                </div>
                {wide && <ProductVisual tint={tint} className="hidden min-h-44 border-l border-white/5 @lg:block" />}
              </SpotlightCard>
            </button>
          </Rise>
        )
      })}
    </div>
  )
}

const skillLabels: Record<string, string> = {
  languages: 'Languages',
  frontend: 'Frontend',
  mobile: 'Mobile',
  state_management: 'State',
  backend: 'Backend',
  cloud_and_db: 'Cloud & data',
  security: 'App security',
  payments_and_analytics: 'Payments & analytics',
}

function Skills() {
  const groups = Object.entries(data.skills).filter(([k]) => skillLabels[k])
  return (
    <div className="grid gap-3 @md:grid-cols-2">
      {groups.map(([key, items], i) => (
        <Rise key={key} i={i}>
          <SpotlightCard className="h-full p-5">
            <p className="mb-3 eyebrow text-mist-dim">{skillLabels[key]}</p>
            <ul className="flex flex-wrap gap-1.5">
              {items.map((s) => (
                <li key={s} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[13px] text-mist transition-colors hover:border-lime/40 hover:text-lime">
                  {s}
                </li>
              ))}
            </ul>
          </SpotlightCard>
        </Rise>
      ))}
    </div>
  )
}

function Journey() {
  return (
    <div className="relative pl-6">
      <div className="absolute inset-y-2 left-[5px] w-px bg-white/[0.08]" />
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.6, ease }}
        className="absolute inset-y-2 left-[5px] w-px origin-top bg-linear-to-b from-lime via-lime/60 to-transparent shadow-[0_0_12px_rgba(169,252,3,0.7)]"
      />
      <ol className="space-y-8">
        {data.experience.map((e, i) => (
          <li key={e.company} className="relative">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15 + i * 0.25, type: 'spring', stiffness: 300, damping: 18 }}
              className={cn('absolute -left-6 top-1.5 size-[11px] rounded-full ring-4 ring-ink-950', i === 0 ? 'bg-lime shadow-[0_0_16px_rgba(169,252,3,0.9)]' : 'bg-ink-600')}
            />
            <Rise i={i * 3}>
              <p className="font-mono text-xs text-mist-dim">{e.duration}</p>
              <h3 className={cn('mt-1 text-xl font-semibold tracking-tight', i === 0 ? 'text-lime' : 'text-white')}>{e.company}</h3>
              <p className="text-sm text-mist">{e.title}</p>
              <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-mist-muted">
                {e.responsibilities.slice(0, 3).map((r) => (
                  <li key={r} className="flex gap-2.5">
                    <span className="mt-[9px] h-px w-2.5 shrink-0 bg-white/25" />
                    {r}
                  </li>
                ))}
              </ul>
            </Rise>
          </li>
        ))}
      </ol>
    </div>
  )
}

function About() {
  return (
    <Rise>
      <SpotlightCard className="grid @md:grid-cols-[200px_1fr]">
        <div className="relative aspect-[16/11] @md:aspect-auto @md:min-h-60">
          <Image src="/avatar.jpeg" alt="Portrait of Jithin Krishna" fill sizes="(min-width: 640px) 200px, 340px" className="object-cover object-[45%_30%]" />
          <div className="absolute inset-0 bg-linear-to-t from-ink-950/70 to-transparent @md:bg-linear-to-l" />
        </div>
        <div className="relative flex flex-col justify-between gap-6 p-6">
          <p className="font-serif text-2xl italic leading-snug text-white">“{data.philosophy}”</p>
          <dl className="grid grid-cols-3 gap-3 border-t border-white/5 pt-5">
            {[['5+', 'years building'], ['20+', 'solutions shipped'], ['GCC', 'market focus']].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-xs text-mist-dim">{l}</dt>
                <dd className="text-2xl font-semibold tracking-tight text-lime">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </SpotlightCard>
    </Rise>
  )
}

function Location() {
  return (
    <Rise>
      <div className="relative h-72 overflow-hidden rounded-2xl card-surface">
        <div className="absolute inset-0 bg-dots opacity-50" />
        <div className="absolute -top-10 left-1/2 w-[440px] -translate-x-1/2 @md:-top-14 @md:left-[66%] @md:w-[500px]">
          <Globe />
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-900/85 px-4 py-3 backdrop-blur-xl">
          <MapPin className="size-4 text-lime" />
          <div className="text-sm">
            <p className="font-medium text-white">{site.location}</p>
            <p className="font-mono text-xs text-mist-muted"><LocalTime /> {site.timezoneLabel}</p>
          </div>
        </div>
      </div>
    </Rise>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="space-y-3">
      <Rise>
        <div className="relative overflow-hidden rounded-2xl card-surface p-5">
          <BorderBeam size={140} duration={9} />
          <p className="eyebrow text-mist-dim">Email</p>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-white @md:text-2xl">{site.email}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-lime-soft active:translate-y-px">
              <Mail className="size-4" /> Write to me
            </a>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(site.email)
                setCopied(true)
                setTimeout(() => setCopied(false), 1800)
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-mist transition hover:border-white/25 hover:text-white"
            >
              {copied ? <Check className="size-4 text-lime" /> : <Copy className="size-4" />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
            </button>
          </div>
        </div>
      </Rise>
      <div className="grid grid-cols-1 gap-3 @xs:grid-cols-2">
        {socials.map((s, i) => (
          <Rise key={s.name} i={i + 1}>
            <a href={s.href} target="_blank" rel="noreferrer" className="group block rounded-2xl">
              <SpotlightCard className="flex items-center justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{s.name}</p>
                  <p className="truncate font-mono text-xs text-mist-dim">{s.handle}</p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-mist-dim transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime" />
              </SpotlightCard>
            </a>
          </Rise>
        ))}
      </div>
    </div>
  )
}

function Codenzic() {
  return (
    <Rise>
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900 p-6 @md:p-8">
        <Meteors />
        <div className="absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,#000,transparent_70%)]" />
        <div className="relative">
          <h3 className="max-w-md text-balance text-2xl font-semibold leading-tight tracking-tight text-white @md:text-3xl">
            The technical engine for <span className="font-serif font-normal italic text-lime">modern business.</span>
          </h3>
          <ul className="mt-6 grid gap-2 @xs:grid-cols-2">
            {data.company.what_we_do.map((p) => (
              <li key={p} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-sm text-mist">{p}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-mist-muted">{data.company.markets.join(' · ')}</p>
            <a href={site.companyUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-lime-soft active:translate-y-px">
              Visit codenzic.com <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </Rise>
  )
}

export function AnswerBlock({ block, projectId, onOpenProject }: { block: Block; projectId?: string; onOpenProject: (p: Project) => void }) {
  return (
    <div className="@container mt-5">
      {block === 'projects' && <Projects focusId={projectId} onOpen={onOpenProject} />}
      {block === 'skills' && <Skills />}
      {block === 'journey' && <Journey />}
      {block === 'about' && <About />}
      {block === 'location' && <Location />}
      {block === 'contact' && <Contact />}
      {block === 'codenzic' && <Codenzic />}
    </div>
  )
}
