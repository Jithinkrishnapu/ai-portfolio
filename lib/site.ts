import data from '@/data/data.json'

/** Mirrors `lib/data.ts` in the portfolio repo so both sites state the same facts. */
export const site = {
  name: 'Jithin Krishna',
  url: 'https://jithinkrishna.com',
  companyUrl: 'https://codenzic.com',
  email: 'jithin@codenzic.com',
  location: 'Muscat, Oman',
  timezone: 'Asia/Muscat',
  timezoneLabel: 'GST',
}

export const socials = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/jithin-krishna-078680177/', handle: 'in/jithin-krishna' },
  { name: 'WhatsApp', href: 'https://wa.me/919048512163', handle: '+91 90485 12163' },
  { name: 'GitHub', href: 'https://github.com/Jithinkrishnapu', handle: '@Jithinkrishnapu' },
  { name: 'X / Twitter', href: 'https://x.com/KrishnaJi29381', handle: '@KrishnaJi29381' },
]

export type Project = {
  id: string
  name: string
  tag: string
  company: string
  description: string
  problem?: string
  tech: string[]
}

export const projects = data.projects as Project[]

const tints = ['#a9fc03', '#5eead4', '#fbbf24', '#a78bfa', '#f472b6', '#60a5fa']
export const tintFor = (id: string) => tints[Math.max(0, projects.findIndex((p) => p.id === id)) % tints.length]
