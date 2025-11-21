"use client"

interface Message {
  type: "user" | "assistant"
  content: string
}

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.type === "user"

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`
          max-w-xs md:max-w-md lg:max-w-lg px-4 py-3
          rounded-2xl relative overflow-hidden
          backdrop-blur-md
          ${isUser
            ? `
              bg-[rgba(255,200,55,0.12)]
              border border-[rgba(255,200,55,0.35)]
              text-[oklch(0.92_0.04_95)]
              shadow-[0_0_25px_oklch(0.85_0.18_85/0.35)]
              rounded-br-none
            `
            : `
              bg-[rgba(255,255,255,0.04)]
              border border-[rgba(255,255,255,0.15)]
              text-[oklch(0.88_0.03_95)]
              shadow-[0_0_20px_rgba(0,0,0,0.4)]
              rounded-bl-none
            `
          }
        `}
      >

        {/* Reflection Layer */}
        <div
          className="
            absolute inset-0 pointer-events-none
            bg-gradient-to-br
            from-[rgba(255,255,255,0.15)]
            via-transparent
            to-transparent
            opacity-40
            mix-blend-overlay
          "
        />

        <p className="relative text-sm leading-relaxed z-10">
          {message.content}
        </p>
      </div>
    </div>
  )
}
