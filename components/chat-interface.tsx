"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import MessageBubble from "./message-bubble"
import ProjectCard from "./project-card"
import { Send } from "lucide-react"
import { getRuleBasedResponse } from "@/lib/chat-rules"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
  projects?: any[]
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "Hi! I'm Jithin, a Senior Software Developer. Ask me about my projects, skills, experience, or anything else you'd like to know!",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Math.random().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Simulate typing delay
    setTimeout(async () => {
      const response = await getRuleBasedResponse(input);
console.log(response.text);
      const assistantMessage: Message = {
        id: Math.random().toString(),
        type: "assistant",
        content: response.text,
        timestamp: new Date(),
        projects: response.projects,
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 800)
  }

  return (
    <div
    className="
      flex flex-col h-[600px]
      rounded-2xl relative
      bg-[rgba(255,255,255,0.04)]
      backdrop-blur-xl backdrop-saturate-150
      overflow-hidden
  
      /* Inner depth */
      shadow-[inset_0_0_50px_rgba(255,200,55,0.04)]
  
      /* Pulsing outer glow */
      before:absolute before:inset-0 before:rounded-2xl
      before:content-[''] before:pointer-events-none
      before:shadow-[0_0_35px_10px_oklch(0.85_0.18_85/0.15)]
      before:animate-gold-pulse
  
      /* Reflection layer */
      after:absolute after:inset-0 after:rounded-2xl
      after:content-[''] after:pointer-events-none
      after:bg-gradient-to-br
      after:from-[rgba(255,255,255,0.35)]
      after:via-[rgba(255,255,255,0.12)]
      after:to-transparent
      after:opacity-0
      after:animate-premium-reflection
      after:mix-blend-screen
    "
  >
  {/* Messages Container */}
  <div className="flex-1 overflow-y-auto p-6 space-y-4">
    {messages.map((message) => (
      <div key={message.id}>
        <MessageBubble message={message} />
        {message.projects && message.projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 ml-12">
            {message.projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    ))}

    {isLoading && (
      <div className="flex gap-2 items-center">
        <div className="w-8 h-8 rounded-full bg-[oklch(0.85_0.14_85)/20] backdrop-blur-md flex items-center justify-center">
          <span className="animate-pulse text-xs text-[oklch(0.85_0.18_85)]">◆</span>
        </div>
        <div className="text-sm text-[oklch(0.80_0.05_95)] animate-pulse">Thinking...</div>
      </div>
    )}

    <div ref={messagesEndRef} />
  </div>

  {/* Input Area */}
  <div
    className="
      p-4 
      bg-[rgba(0,0,0,0.35)]
      backdrop-blur-xl 
      backdrop-saturate-150
      shadow-[inset_0_0_25px_rgba(255,200,55,0.06)]
    "
  >
    <div className="flex gap-2">
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
          }
        }}
        placeholder="Ask me anything..."
        className="
          rounded-lg 
          bg-[rgba(255,255,255,0.06)]
          border border-[rgba(255,200,55,0.25)]
          text-[oklch(0.92_0.04_95)]
          placeholder-[oklch(0.75_0.05_100)/70]
          backdrop-blur-md 
          focus-visible:ring-[oklch(0.85_0.18_85)]
        "
      />
      <Button
        onClick={handleSend}
        disabled={!input.trim() || isLoading}
        size="icon"
        className="
          rounded-lg 
          bg-gradient-to-br 
          from-[oklch(0.85_0.18_85)] 
          to-[oklch(0.70_0.15_80)]
          text-black 
          font-semibold
          hover:shadow-[0_0_20px_oklch(0.85_0.18_85)/40]
        "
      >
        <Send className="w-4 h-4" />
      </Button>
    </div>
  </div>
</div>

  
  )
}
