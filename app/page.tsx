"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import AnimatedBackground from "@/components/animated-background"
import ChatInterface from "@/components/chat-interface"
import Image from "next/image"

export default function Home() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null

  return (
    <main className="w-full min-h-screen relative overflow-hidden bg-black text-white">

      {/* Animated 3D Background */}
      <AnimatedBackground />

      {/* Gold Tint Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at top, rgba(255,200,55,0.08), transparent 65%),
            linear-gradient(to bottom, rgba(255,200,55,0.05), rgba(0,0,0,0.9))
          `,
        }}
      />

      {/* HERO SECTION */}
      <div className="relative z-10 pt-20 pb-10 max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-14">

        {/* LEFT SECTION — Image + Title + Animated Subtitle */}
        <motion.div
          className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          {/* Profile Image */}
          <motion.div
            className="mb-6 relative"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Image
              src={require("../public/profile.jpg")}
              width={160}
              height={160}
              className="
                rounded-2xl
                shadow-[0_0_40px_rgba(255,200,55,0.25)]
                border border-[rgba(255,200,55,0.25)]
              "
              alt="profile"
            />
          </motion.div>

          {/* Name */}
          <motion.h1
            className="text-5xl font-bold mb-3 bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(90deg, oklch(0.85 0.18 85), oklch(0.78 0.17 75))",
            }}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            Jithin Krishna
          </motion.h1>

          {/* Role */}
          <motion.p
            className="text-lg text-[oklch(0.82_0.04_90)]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
          >
            Senior Software Developer
          </motion.p>

          {/* Location */}
          <motion.p
            className="text-sm text-[oklch(0.75_0.03_95)] mb-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7 }}
          >
            Kerala, India
          </motion.p>

          {/* Animated Subtitle */}
          <motion.p
            className="text-[15px] max-w-md text-[oklch(0.80_0.02_95)] leading-relaxed"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.7 }}
          >
            I build modern, scalable Web & Mobile applications with clean architecture,
            strong UI/UX foundations, and production-ready code.
          </motion.p>

          {/* Gold Accent Bar */}
          <motion.div
            className="mt-6 w-24 h-[3px] bg-[oklch(0.85_0.18_85)] rounded-full shadow-[0_0_12px_oklch(0.85_0.18_85)]"
            initial={{ width: 0 }}
            animate={{ width: 96 }}
            transition={{ delay: 0.7, duration: 0.7 }}
          />
        </motion.div>

        {/* RIGHT SECTION — AI Chat */}
        <motion.div
          className="flex-1 flex justify-center"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          <ChatInterface />
        </motion.div>

      </div>
    </main>
  )
}
