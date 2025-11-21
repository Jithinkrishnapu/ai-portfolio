"use client"

import { useEffect, useRef } from "react"

export default function AnimatedBackground() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    if (typeof window === "undefined" || !window.THREE) return console.warn("Three.js not loaded")

    const THREE = window.THREE as any

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // ====== SCENE ======
    const scene = new THREE.Scene()

    // ====== CAMERA ======
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    camera.position.z = 60

    // ====== RENDERER ======
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // =====================================================
    // 🔥 GOLDEN FIREFLIES + TRAILS
    // =====================================================

    const FIREFLY_COUNT = 35
    const TRAIL_PARTICLES = 600 // soft golden spark particles

    // Firefly positions
    const fireflyGeometry = new THREE.BufferGeometry()
    const fireflyPositions = new Float32Array(FIREFLY_COUNT * 3)

    // Velocities
    const velocities = new Float32Array(FIREFLY_COUNT * 3)

    for (let i = 0; i < FIREFLY_COUNT; i++) {
      fireflyPositions[i * 3] = (Math.random() - 0.5) * 140
      fireflyPositions[i * 3 + 1] = (Math.random() - 0.5) * 140
      fireflyPositions[i * 3 + 2] = (Math.random() - 0.5) * 140

      velocities[i * 3] = (Math.random() - 0.5) * 0.3
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.3
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.3
    }

    fireflyGeometry.setAttribute("position", new THREE.BufferAttribute(fireflyPositions, 3))

    const fireflyMaterial = new THREE.PointsMaterial({
      color: 0xffd475,
      size: 3.2,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
    })

    const fireflies = new THREE.Points(fireflyGeometry, fireflyMaterial)
    scene.add(fireflies)

    // ====== TRAIL SYSTEM ======

    const trailGeometry = new THREE.BufferGeometry()
    const trailPositions = new Float32Array(TRAIL_PARTICLES * 3)
    const trailLife = new Float32Array(TRAIL_PARTICLES)

    for (let i = 0; i < TRAIL_PARTICLES; i++) {
      trailPositions[i * 3] = 9999 // hide initially
      trailPositions[i * 3 + 1] = 9999
      trailPositions[i * 3 + 2] = 9999
      trailLife[i] = 0
    }

    trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3))
    const trailMaterial = new THREE.PointsMaterial({
      color: 0xffd475,
      size: 1.5,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    })

    const trails = new THREE.Points(trailGeometry, trailMaterial)
    scene.add(trails)

    // =====================================================
    // 🔄 ANIMATION LOOP
    // =====================================================

    let animationFrameId: number
    let trailIndex = 0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)

      // ==== UPDATE FIREFLIES ====
      const posArray = fireflies.geometry.attributes.position.array
      const trailArray = trails.geometry.attributes.position.array

      for (let i = 0; i < FIREFLY_COUNT; i++) {
        const i3 = i * 3

        posArray[i3] += velocities[i3]
        posArray[i3 + 1] += velocities[i3 + 1]
        posArray[i3 + 2] += velocities[i3 + 2]

        // Wrap movement
        for (let axis = 0; axis < 3; axis++) {
          const idx = i3 + axis
          if (posArray[idx] > 80) posArray[idx] = -80
          if (posArray[idx] < -80) posArray[idx] = 80
        }

        // DROP TRAIL PARTICLE
        trailArray[trailIndex * 3] = posArray[i3]
        trailArray[trailIndex * 3 + 1] = posArray[i3 + 1]
        trailArray[trailIndex * 3 + 2] = posArray[i3 + 2]
        trailLife[trailIndex] = 1 // alive

        trailIndex = (trailIndex + 1) % TRAIL_PARTICLES
      }

      // ==== FADE TRAIL ====
      for (let i = 0; i < TRAIL_PARTICLES; i++) {
        if (trailLife[i] > 0) {
          trailLife[i] -= 0.008 // fade speed
          if (trailLife[i] <= 0) {
            trailArray[i * 3] = 9999 // hide
            trailArray[i * 3 + 1] = 9999
            trailArray[i * 3 + 2] = 9999
          }
        }
      }

      fireflies.geometry.attributes.position.needsUpdate = true
      trails.geometry.attributes.position.needsUpdate = true

      renderer.render(scene, camera)
    }

    animate()

    // ==== HANDLE RESIZE ====
    const handleResize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener("resize", handleResize)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener("resize", handleResize)
      renderer.dispose()
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      style={{
        background: `
          radial-gradient(circle at 50% 50%, oklch(0.10 0.07 85) 0%, oklch(0.04 0.02 85) 70%, black 100%),
          linear-gradient(155deg, oklch(0.10 0.05 85), oklch(0.02 0.01 85))
        `,
        backgroundBlendMode: "screen",
      }}
    />
  )
}
