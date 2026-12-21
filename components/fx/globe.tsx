'use client'

/** Magic UI Globe (cobe), same markers as the portfolio's Codenzic section. */

import createGlobe from 'cobe'
import { useEffect, useRef } from 'react'

export default function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Swing into view, then settle on Muscat.
    const target = 3.7
    let phi = still ? target : target - 2.4
    let t = 0
    let width = canvas.offsetWidth
    const ro = new ResizeObserver(() => (width = canvas.offsetWidth))
    ro.observe(canvas)
    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi,
      theta: 0.32,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 5,
      baseColor: [0.16, 0.17, 0.2],
      markerColor: [0.4, 0.95, 0.02],
      glowColor: [0.12, 0.14, 0.1],
      markers: [
        { location: [23.588, 58.3829], size: 0.12 },
        { location: [9.9312, 76.2673], size: 0.07 },
        { location: [25.2048, 55.2708], size: 0.05 },
        { location: [24.7136, 46.6753], size: 0.05 },
        { location: [25.2854, 51.531], size: 0.04 },
      ],
      onRender: (state) => {
        if (!still) {
          phi += (target - phi) * 0.03
          t += 0.006
        }
        state.phi = phi + Math.sin(t) * 0.18
        state.width = width * 2
        state.height = width * 2
      },
    })
    canvas.style.opacity = '1'
    return () => {
      globe.destroy()
      ro.disconnect()
    }
  }, [])
  return <canvas ref={canvasRef} aria-hidden className="aspect-square w-full opacity-0 transition-opacity duration-1000 [contain:layout_paint_size]" />
}
