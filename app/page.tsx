"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, Brain, FileImage, X, Loader2, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { LoadingScanner } from "@/components/loading-scanner"
import { MedicalBackground } from "@/components/medical-background"
import { PredictionResults } from "@/components/prediction-results"

interface PredictionResult {
  prediction: string
  confidence: number
  probabilities: {
    glioma: number
    meningioma: number
    pituitary: number
    notumor: number
  }
}

export default function MRIClassifier() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
      setPrediction(null)

      // Simulate upload progress
      setUploadProgress(0)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progressInterval)
            return 100
          }
          return prev + 10
        })
      }, 100)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const clearImage = () => {
    setSelectedImage(null)
    setImagePreview(null)
    setPrediction(null)
    setUploadProgress(0)
  }

  const analyzeMRI = async () => {
    if (!selectedImage) return

    setIsLoading(true)

    // Simulate processing time (2-3 seconds)
    await new Promise((resolve) => setTimeout(resolve, 2500))

    // Demo prediction result - you can replace this with your actual prediction logic
    const demoResult: PredictionResult = {
      prediction: "glioma",
      confidence: 0.87,
      probabilities: {
        glioma: 0.87,
        meningioma: 0.08,
        pituitary: 0.03,
        notumor: 0.02,
      },
    }

    setPrediction(demoResult)
    setIsLoading(false)
  }

  const startNewAnalysis = () => {
    clearImage()
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background relative">
      {/* Medical background elements */}
      <MedicalBackground />

      <div className="container mx-auto px-4 py-8 max-w-4xl relative z-10">
        {/* Header with enhanced animations */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative p-4 bg-primary/10 rounded-full">
              <Brain className="w-12 h-12 text-primary animate-pulse-medical" />
              <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4 text-balance animate-fade-in">
            MRI Brain Tumor Classifier
          </h1>
          <p
            className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            Advanced deep learning analysis for MRI brain scans. Upload your image to detect and classify potential
            tumor types with high accuracy.
          </p>
        </div>

        {/* Show upload interface only if no prediction or if starting new analysis */}
        {!prediction && (
          <>
            {/* Enhanced Upload Area */}
            <Card className="mb-8 border-2 border-dashed border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
              <CardContent className="p-8">
                <div
                  className={cn(
                    "relative border-2 border-dashed rounded-lg p-12 text-center transition-all duration-300",
                    dragActive
                      ? "border-primary bg-primary/5 scale-105 shadow-lg shadow-primary/20"
                      : "border-border hover:border-primary/50 hover:bg-card/50 hover:scale-102",
                  )}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isLoading}
                  />

                  <div className="flex flex-col items-center space-y-4">
                    <div
                      className={cn(
                        "p-4 rounded-full transition-all duration-300",
                        dragActive ? "bg-primary/20 scale-110" : "bg-primary/10",
                      )}
                    >
                      <Upload
                        className={cn(
                          "w-8 h-8 text-primary transition-transform duration-300",
                          dragActive && "scale-110",
                        )}
                      />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-foreground mb-2">
                        {dragActive ? "Drop your MRI image here" : "Drop your MRI image here or click to browse"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Supports JPG, PNG formats • Maximum file size: 10MB
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      className="mt-4 hover:bg-primary/5 hover:border-primary/50 transition-all duration-300 bg-transparent"
                      disabled={isLoading}
                    >
                      <FileImage className="w-4 h-4 mr-2" />
                      Choose File
                    </Button>
                  </div>

                  {/* Upload progress bar */}
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Image Preview */}
            {imagePreview && (
              <Card className="mb-8 overflow-hidden animate-fade-in border-primary/20 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold text-foreground">MRI Image Preview</h3>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearImage}
                      disabled={isLoading}
                      className="hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="relative bg-card rounded-lg p-4 mb-6 overflow-hidden">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="MRI Preview"
                      className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg transition-all duration-300 hover:scale-105"
                    />

                    {/* Enhanced loading overlay */}
                    {isLoading && (
                      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <LoadingScanner />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <Button
                      onClick={analyzeMRI}
                      disabled={isLoading || !selectedImage}
                      className="px-8 py-3 text-base font-medium medical-gradient hover:opacity-90 transition-all duration-300 hover:scale-105 disabled:hover:scale-100"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Brain className="w-5 h-5 mr-2" />
                          Analyze MRI Scan
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {prediction && (
          <div className="space-y-6">
            <PredictionResults result={prediction} imageUrl={imagePreview || undefined} />

            {/* New Analysis Button */}
            <div className="text-center pt-6">
              <Button
                onClick={startNewAnalysis}
                variant="outline"
                className="px-8 py-3 text-base font-medium hover:bg-primary/5 hover:border-primary/50 transition-all duration-300 bg-transparent"
              >
                <Upload className="w-5 h-5 mr-2" />
                Analyze Another Image
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
