'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import Orb from '@/components/fx/orb'
import { cn } from '@/lib/utils'
import { ease } from '@/components/fx/primitives'

export type Mood = 'idle' | 'thinking' | 'speaking' | 'listening'

const speeds: Record<Mood, number> = { idle: 0.6, thinking: 3.2, speaking: 1.5, listening: 1.8 }

/**
 * The portrait inside a live orb. Only one is mounted at a time: it starts in the
 * hero and travels (shared layoutId) to whichever answer is newest.
 */
export function Presence({ mood, className }: { mood: Mood; className?: string }) {
  const active = mood !== 'idle'
  return (
    <motion.div layoutId="presence" transition={{ duration: 0.7, ease }} className={cn('relative shrink-0', className)}>
      <div className="absolute inset-[21%] overflow-hidden rounded-full">
        <Image src="/avatar.jpeg" alt="" fill priority sizes="160px" className="origin-[45%_25%] scale-[1.7] object-cover object-[42%_50%]" />
      </div>
      <Orb
        colors={['#a9fc03', '#e8ffb8', '#1c4a00']}
        backgroundColor="#07080a"
        speed={speeds[mood]}
        wobble={active ? 2.2 : 1}
        glow={active ? 1.5 : 1}
        bleed={0.7}
        forceHoverState={active}
        intro={false}
        className="!absolute inset-0"
      />
    </motion.div>
  )
}
