'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import Link from 'next/link'
import { tintFor, type Project } from '@/lib/site'
import { ProductVisual } from './blocks'

/** Bottom sheet on small screens, centred card on larger ones. */
export function ProjectSheet({ project, open, onClose, onAsk }: { project: Project | null; open: boolean; onClose: () => void; onAsk: (q: string) => void }) {
  if (!project) return null
  const tint = tintFor(project.id)
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-3xl border border-white/10 bg-ink-900 shadow-[0_40px_120px_-20px_#000] outline-none duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-16 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl">
          <ProductVisual tint={tint} className="h-44 border-b border-white/5 sm:h-52" />
          <Dialog.Close aria-label="Close" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-white/10 bg-ink-900/80 text-mist transition hover:text-white">
            <X className="size-4" />
          </Dialog.Close>
          <div className="p-6 sm:p-8">
            <p className="eyebrow" style={{ color: tint }}>{project.tag}</p>
            <Dialog.Title className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white">{project.name}</Dialog.Title>
            <p className="mt-1 text-sm text-mist-dim">{project.company}</p>
            {project.problem && <p className="mt-5 text-[15px] leading-relaxed text-mist"><span className="text-mist-dim">The problem. </span>{project.problem}</p>}
            <Dialog.Description className="mt-4 text-[15px] leading-relaxed text-mist">{project.description}</Dialog.Description>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {project.tech.map((t) => <li key={t} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[13px] text-mist">{t}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2">
              <button onClick={() => onAsk('Can we build something similar?')} className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-soft active:translate-y-px">
                Build something similar <ArrowRight className="size-4" />
              </button>
              <Link href={`/projects/${project.id}`} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-mist transition hover:border-white/25 hover:text-white">
                Open page <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
