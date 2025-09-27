"use client"

import { useEffect, useState } from "react"

interface FloatingElement {
  id: number
  x: number
  y: number
  size: number
  delay: number
  duration: number
}

export function MedicalBackground() {
  const [elements, setElements] = useState<FloatingElement[]>([])

  useEffect(() => {
    // Generate floating medical elements
    const newElements: FloatingElement[] = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 8 + 4,
      delay: Math.random() * 6,
      duration: Math.random() * 4 + 6,
    }))
    setElements(newElements)
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Floating molecules/particles */}
      {elements.map((element) => (
        <div
          key={element.id}
          className="absolute rounded-full bg-primary/10 animate-float-molecule"
          style={{
            left: `${element.x}%`,
            top: `${element.y}%`,
            width: `${element.size}px`,
            height: `${element.size}px`,
            animationDelay: `${element.delay}s`,
            animationDuration: `${element.duration}s`,
          }}
        />
      ))}

      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(rgba(5, 150, 105, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(5, 150, 105, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Heartbeat line animation */}
      <div className="absolute top-20 left-0 w-full h-px overflow-hidden">
        <div className="relative w-full h-full">
          <svg className="absolute left-0 top-0 w-full h-8 opacity-20" viewBox="0 0 1000 40" preserveAspectRatio="none">
            <path
              d="M0,20 L200,20 L220,5 L240,35 L260,20 L280,20 L300,10 L320,30 L340,20 L1000,20"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              className="text-primary animate-pulse"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
