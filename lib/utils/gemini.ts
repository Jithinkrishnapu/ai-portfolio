import type { HistoryItem } from '@/lib/chat-rules'

/** Throws when no answer came back, so the UI can offer a retry. */
export async function askGemini(prompt: string, history: HistoryItem[], signal: AbortSignal): Promise<string> {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputText: prompt, history }),
    signal,
  })
  const data = await res.json()
  if (!res.ok || !data.success || !data.result) throw new Error(data.error ?? 'No answer')
  return data.result
}
