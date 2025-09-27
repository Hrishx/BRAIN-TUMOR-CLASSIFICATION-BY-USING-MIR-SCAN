"use client"

import { Brain, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingScannerProps {
  className?: string
  message?: string
  subMessage?: string
}

export function LoadingScanner({
  className,
  message = "Analyzing MRI scan...",
  subMessage = "Deep learning model processing",
}: LoadingScannerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8", className)}>
      {/* Main scanning animation */}
      <div className="relative mb-6">
        {/* Outer ring */}
        <div className="w-24 h-24 border-4 border-primary/20 rounded-full animate-spin">
          <div
            className="absolute inset-2 border-4 border-transparent border-t-primary rounded-full animate-spin"
            style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
          />
        </div>

        {/* Inner brain icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Brain className="w-8 h-8 text-primary animate-pulse-medical" />
        </div>

        {/* Scanning line effect */}
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-scan-line opacity-60" />
        </div>
      </div>

      {/* Progress indicators */}
      <div className="flex space-x-2 mb-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 bg-primary rounded-full animate-pulse"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </div>

      {/* Text messages */}
      <div className="text-center">
        <p className="text-base font-medium text-foreground mb-1">{message}</p>
        <p className="text-sm text-muted-foreground">{subMessage}</p>
      </div>

      {/* Activity indicator */}
      <div className="flex items-center mt-4 text-xs text-muted-foreground">
        <Activity className="w-3 h-3 mr-1 animate-pulse" />
        <span>Neural network active</span>
      </div>
    </div>
  )
}
