import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductVisual } from '@/components/chat/blocks'
import { projects, tintFor } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projects.map((p) => ({ id: p.id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const project = projects.find((p) => p.id === id)
  return project ? { title: project.name, description: project.description } : {}
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params
  const i = projects.findIndex((p) => p.id === id)
  const project = projects[i]
  if (!project) notFound()
  const next = projects[(i + 1) % projects.length]
  const tint = tintFor(project.id)

  return (
    <main className="relative isolate min-h-dvh overflow-x-clip">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[600px] bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
      <div className="mx-auto max-w-5xl px-5 pb-16 pt-5 sm:px-6">
        <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-ink-900/70 pl-3 pr-4 text-sm text-mist backdrop-blur-xl transition hover:border-white/25 hover:text-white">
          <ArrowLeft className="size-4" /> Back to chat
        </Link>

        <div className="mt-14 grid gap-x-16 gap-y-8 md:grid-cols-[1.5fr_1fr] md:items-end">
          <div>
            <p className="eyebrow" style={{ color: tint }}>{project.tag}</p>
            <h1 className="mt-4 text-balance text-[clamp(2.5rem,7vw,4.75rem)] font-semibold leading-[1] tracking-[-0.045em] text-white">{project.name}</h1>
          </div>
          <p className="text-mist-muted md:pb-2">Built at <span className="text-white">{project.company}</span></p>
        </div>

        <ProductVisual large tint={tint} className="mt-12 h-64 rounded-[2rem] border border-white/[0.08] bg-ink-850 sm:h-96" />

        <div className="mt-14 grid gap-x-16 gap-y-10 md:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            {project.problem && (
              <section>
                <h2 className="text-sm text-mist-dim">The problem</h2>
                <p className="mt-2 text-pretty text-xl leading-relaxed text-mist">{project.problem}</p>
              </section>
            )}
            <section>
              <h2 className="text-sm text-mist-dim">What we built</h2>
              <p className="mt-2 text-pretty text-xl leading-relaxed text-white">{project.description}</p>
            </section>
          </div>
          <section>
            <h2 className="text-sm text-mist-dim">Stack and features</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {project.tech.map((t) => <li key={t} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[13px] text-mist">{t}</li>)}
            </ul>
          </section>
        </div>

        <Link href={`/projects/${next.id}`} className="group mt-20 flex items-center justify-between gap-6 border-t border-white/[0.08] pt-8">
          <span>
            <span className="text-sm text-mist-dim">Next project</span>
            <span className="mt-1 block text-2xl font-semibold tracking-tight text-white transition-colors group-hover:text-lime sm:text-3xl">{next.name}</span>
          </span>
          <ArrowRight className="size-6 shrink-0 text-mist-dim transition group-hover:translate-x-1 group-hover:text-lime" />
        </Link>
      </div>
    </main>
  )
}
