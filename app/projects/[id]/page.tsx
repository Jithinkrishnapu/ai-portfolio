"use client"

import { useState, useEffect } from "react"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import data from "@/data/data.json"

export default function ProjectPage({ params }: { params: { id: string } }) {
  const project = data.projects.find((p) => p.id === params.id)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Project Not Found</h1>
          <Link href="/" className="text-primary hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 sticky top-0 z-10 backdrop-blur-xl bg-background/90">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Project Header */}
        <div className="mb-12 space-y-4">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary">
            {project.name}
          </h1>
          <p className="text-xl text-muted-foreground">{project.description}</p>

          {/* Tech Stack */}
          <div className="flex flex-wrap gap-2 pt-4">
            {project.tech.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Project Image */}
        <div className="rounded-xl overflow-hidden border border-border/50 mb-12 bg-card/50 backdrop-blur-sm p-8 min-h-80 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <div className="text-6xl mb-4">🎨</div>
            <p>Project showcase coming soon</p>
          </div>
        </div>

        {/* About Section */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-3">About this Project</h2>
              <p className="text-muted-foreground leading-relaxed">
                {project.description} This project demonstrates expertise in {project.tech.slice(0, 2).join(" and ")}{" "}
                technologies.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-3">Key Features</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">→</span>
                  <span>Modern, responsive user interface</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">→</span>
                  <span>Scalable architecture</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">→</span>
                  <span>Performance optimized</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Side Info */}
          <div className="rounded-xl border border-border/50 bg-card/50 p-6 h-fit">
            <h3 className="font-bold mb-4">Technologies</h3>
            <div className="space-y-2">
              {project.tech.map((tech) => (
                <div key={tech} className="text-sm text-muted-foreground">
                  {tech}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center pt-8 border-t border-border/50">
          <Link href="/">
            <button className="text-primary hover:underline">← Back to home</button>
          </Link>
        </div>
      </div>
    </main>
  )
}
