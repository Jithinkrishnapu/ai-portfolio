"use client"

import { ExternalLink } from "lucide-react"
import Link from "next/link"

interface Project {
  id: string
  name: string
  description: string
  tech: string[]
}

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.id}`} className="block">
      <div
        className="
          group relative overflow-hidden rounded-xl p-4 cursor-pointer
          backdrop-blur-lg bg-[rgba(255,255,255,0.04)]
          border border-[rgba(255,200,55,0.25)]

          shadow-[0_0_20px_rgba(0,0,0,0.45)]
          hover:shadow-[0_0_35px_oklch(0.85_0.18_85/0.35)]

          transition-all duration-300
        "
      >
        {/* Holographic Gold Shine */}
        <div
          className="
            absolute inset-0 opacity-0 group-hover:opacity-20
            bg-gradient-to-br
            from-[rgba(255,200,55,0.35)]
            via-[rgba(255,200,55,0.1)]
            to-transparent
            transition-opacity duration-300
            pointer-events-none
            mix-blend-screen
          "
        />

        {/* Moving Reflection */}
        <div
          className="
            absolute inset-0 pointer-events-none
            bg-gradient-to-r
            from-transparent via-[rgba(255,255,255,0.18)] to-transparent
            opacity-0 group-hover:opacity-40
            translate-x-[-150%] group-hover:translate-x-[150%]
            transition-all duration-700 ease-out
            skew-x-12
          "
        />

        {/* Content */}
        <div className="relative z-10 space-y-3">
          {/* Title */}
          <div className="flex items-start justify-between gap-2">
            <h3
              className="
                font-semibold text-sm 
                text-[oklch(0.9_0.03_95)]
                group-hover:text-[oklch(0.85_0.18_85)]
                transition-colors
              "
            >
              {project.name}
            </h3>
            <ExternalLink
              className="
                w-4 h-4 
                text-[oklch(0.75_0.03_95)]
                opacity-0 group-hover:opacity-100
                group-hover:text-[oklch(0.85_0.18_85)]
                transition-all
              "
            />
          </div>

          {/* Description */}
          <p className="text-xs text-[oklch(0.75_0.02_95)] line-clamp-2">
            {project.description}
          </p>

          {/* Tech Tags */}
          <div className="flex flex-wrap gap-1">
            {project.tech.slice(0, 2).map((t) => (
              <span
                key={t}
                className="
                  text-[oklch(0.85_0.18_85)]
                  text-[10px] px-2 py-1 rounded-full
                  bg-[rgba(255,200,55,0.15)]
                  border border-[rgba(255,200,55,0.25)]
                  backdrop-blur-md
                "
              >
                {t}
              </span>
            ))}

            {project.tech.length > 2 && (
              <span
                className="
                  text-[oklch(0.85_0.18_85)]
                  text-[10px] px-2 py-1 rounded-full
                  bg-[rgba(255,200,55,0.15)]
                  border border-[rgba(255,200,55,0.25)]
                  backdrop-blur-md
                "
              >
                +{project.tech.length - 2}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
