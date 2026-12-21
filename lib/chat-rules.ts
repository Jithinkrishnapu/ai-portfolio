import data from '@/data/data.json'
import { projects, type Project } from '@/lib/site'
import { askGemini } from './utils/gemini'

/** The rich section dropped in under an answer. */
export type Block = 'projects' | 'skills' | 'journey' | 'about' | 'location' | 'contact' | 'codenzic'

export type Answer = {
  text: string
  block?: Block
  /** Set when the question named one project. */
  projectId?: string
  followUps: string[]
}

const has = (input: string, ...patterns: RegExp[]) => patterns.some((p) => p.test(input))

const findProject = (input: string): Project | undefined =>
  projects.find((p) => {
    const names = [p.id.replace(/-/g, ' '), p.name.toLowerCase().split(/ \(| & /)[0]]
    return names.some((n) => input.includes(n))
  })

function ruleFor(raw: string): Answer | null {
  const input = raw.toLowerCase().trim()

  // Only a bare greeting gets a greeting. "Hey, what have you built?" is a question.
  if (/^(hi+|hello|hey+|hai|yo|sup|good (morning|afternoon|evening))( there| jithin)?[\s!.,?👋]*$/.test(input)) {
    return {
      text: "Hey, good to have you here. Ask me what I've built, how I work, or what we could build together.",
      followUps: ["What have you built?", 'What is Codenzic?', 'How do I reach you?'],
    }
  }

  // "Why…" and "How do you…" want reasoning, not a canned section. "How do I reach you?" still matches below.
  if (/^(why|how (do|did|would|can|could) you|how (long|much|many|often))\b/.test(input)) return null

  const project = findProject(input)
  if (project) {
    return {
      text: `${project.name} is one of the products I worked on at ${project.company}. ${project.description}`,
      block: 'projects',
      projectId: project.id,
      followUps: ['Show me all projects', "What's your tech stack?", 'Can we build something similar?'],
    }
  }

  if (has(input, /\b(contact|e-?mail|hire|hiring|whatsapp|linkedin|get in touch|book a call|work with you|work together|build something)\b/, /\breach (you|out)\b/, /\bconnect with\b/)) {
    return {
      text: "Let's talk. Email is the best place to start, and WhatsApp is the quickest.",
      block: 'contact',
      followUps: ['Where are you based?', 'What is Codenzic?', 'Show me your work'],
    }
  }

  if (has(input, /\b(resume|résumé|cv)\b/)) {
    return {
      text: "My career path is below. If you need a formal CV, email me and tell me what it's for.",
      block: 'journey',
      followUps: ['How do I reach you?', "What's your tech stack?"],
    }
  }

  if (has(input, /\b(codenzic|your company|your startup)\b/)) {
    return {
      text: 'Codenzic Innovations is the company I co-founded. We build software that solves real business problems, from Kochi, for India and the GCC.',
      block: 'codenzic',
      followUps: ['Show me your work', 'Can we work together?', 'What was your path here?'],
    }
  }

  if (has(input, /\b(projects|portfolio|case stud(y|ies)|your work|shipped)\b/, /\bhave you (built|made|worked on)\b/, /\bwork you did\b/)) {
    return {
      text: "Here's a selection, from retail and enterprise systems at Codenzic to healthcare products at Mykare. Open any card for the detail.",
      block: 'projects',
      followUps: ['Tell me about TyreSelect', "What's your tech stack?", 'Can we work together?'],
    }
  }

  if (has(input, /\b(skills?|technolog(y|ies)|tech stack|stack|tools|languages)\b/)) {
    return {
      text: 'This is the toolkit I reach for. I pick from it by business problem, not by trend.',
      block: 'skills',
      followUps: ['Show me your work', 'What was your path here?', 'What is Codenzic?'],
    }
  }

  if (has(input, /\b(where are you|where do you live|which place|your place|hometown|location|based|time ?zone)\b/)) {
    return {
      text: "I'm in Muscat, Oman. Codenzic is based in Kochi, and we work across India and the GCC.",
      block: 'location',
      followUps: ['How do I reach you?', 'What is Codenzic?'],
    }
  }

  if (has(input, /\b(experience|career|background|work history|jobs?|journey|path|achievements?|mykare)\b/)) {
    return {
      text: 'I went from writing production code to shaping company strategy. Each step moved my focus from features to outcomes.',
      block: 'journey',
      followUps: ['Show me your work', 'What is Codenzic?', "What's your tech stack?"],
    }
  }

  if (has(input, /\b(who are you|introduce yourself|about (you|yourself|jithin)|who is jithin)\b/)) {
    return {
      text: data.overview,
      block: 'about',
      followUps: ['Show me your work', 'What was your path here?', 'How do I reach you?'],
    }
  }

  return null
}

export type HistoryItem = { role: 'user' | 'assistant'; text: string }

export async function getAnswer(input: string, history: HistoryItem[], signal: AbortSignal): Promise<Answer> {
  const rule = ruleFor(input)
  if (rule) return rule
  const text = await askGemini(input, history, signal)
  return { text, followUps: ['Show me your work', 'What is Codenzic?', 'How do I reach you?'] }
}
