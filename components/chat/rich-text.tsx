import { Fragment, type ReactNode } from 'react'

/** Just enough Markdown for model replies: paragraphs, lists, bold and inline code. */

const STEP = 0.022
const MAX = 2.2

/** Seconds until the last word has landed. */
export const revealTime = (text: string) => Math.min(text.split(/\s+/).length * STEP, MAX) + 0.4

export function RichText({ text, animate }: { text: string; animate: boolean }) {
  const step = Math.min(STEP, MAX / Math.max(1, text.split(/\s+/).length))
  let n = 0

  const words = (s: string, wrap?: (c: ReactNode) => ReactNode) =>
    s.split(/(\s+)/).map((w, i) => {
      if (!w.trim()) return <Fragment key={i}>{w}</Fragment>
      const inner = wrap ? wrap(w) : w
      return animate ? (
        <span key={i} className="inline-block animate-word" style={{ animationDelay: `${n++ * step}s` }}>{inner}</span>
      ) : (
        <Fragment key={i}>{inner}</Fragment>
      )
    })

  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
      if (/^\*\*.+\*\*$/.test(part)) return <Fragment key={i}>{words(part.slice(2, -2), (c) => <strong className="font-semibold text-white">{c}</strong>)}</Fragment>
      if (/^`.+`$/.test(part)) return <Fragment key={i}>{words(part.slice(1, -1), (c) => <code className="font-mono text-[0.9em] text-lime">{c}</code>)}</Fragment>
      return <Fragment key={i}>{words(part)}</Fragment>
    })

  const out: ReactNode[] = []
  let list: ReactNode[] = []
  const flush = () => {
    if (list.length) out.push(<ul key={`l${out.length}`} className="space-y-1.5">{list}</ul>)
    list = []
  }
  text.split('\n').forEach((line, i) => {
    const item = line.match(/^\s*(?:[*•-]|\d+\.)\s+(.*)/)
    if (item) {
      list.push(
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-[0.7em] size-1 shrink-0 rounded-full bg-lime" />
          <span className="min-w-0">{inline(item[1])}</span>
        </li>,
      )
      return
    }
    flush()
    if (line.trim()) out.push(<p key={i}>{inline(line.replace(/^#+\s*/, ''))}</p>)
  })
  flush()

  return <div className="space-y-3 text-pretty text-[15px] leading-relaxed text-mist sm:text-base sm:leading-relaxed">{out}</div>
}
