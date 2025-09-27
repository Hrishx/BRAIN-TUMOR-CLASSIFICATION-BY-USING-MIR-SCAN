"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, AlertTriangle, Info, Download, Share2, Brain, Activity, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { jsPDF } from "jspdf"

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

interface PredictionResultsProps {
  result: PredictionResult
  imageUrl?: string
  className?: string
}

const tumorInfo = {
  glioma: {
    description:
      "A type of tumor that occurs in the brain and spinal cord. Gliomas begin in the gluey supportive cells (glial cells) that surround nerve cells.",
    severity: "high",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: AlertTriangle,
    recommendations: [
      "Immediate consultation with a neurosurgeon",
      "MRI with contrast for detailed imaging",
      "Consider biopsy for definitive diagnosis",
      "Discuss treatment options including surgery, radiation, or chemotherapy",
    ],
  },
  meningioma: {
    description:
      "A tumor that arises from the meninges — the membranes that surround your brain and spinal cord. Most meningiomas are noncancerous (benign).",
    severity: "medium",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    icon: Info,
    recommendations: [
      "Follow-up with neurologist or neurosurgeon",
      "Regular monitoring with periodic MRI scans",
      "Assess symptoms and neurological function",
      "Surgical evaluation if tumor is large or causing symptoms",
    ],
  },
  pituitary: {
    description:
      "A growth of abnormal cells in the tissues of the pituitary gland. Most pituitary tumors are benign adenomas.",
    severity: "medium",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    icon: Info,
    recommendations: [
      "Endocrinologist consultation for hormone evaluation",
      "Complete hormonal panel testing",
      "Ophthalmologic examination for visual field defects",
      "Consider treatment based on size and hormone production",
    ],
  },
  notumor: {
    description: "No tumor detected in the MRI scan. The brain tissue appears normal based on the AI analysis.",
    severity: "low",
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    icon: CheckCircle,
    recommendations: [
      "Continue regular health monitoring",
      "Maintain healthy lifestyle habits",
      "Follow up with healthcare provider as scheduled",
      "Report any new neurological symptoms promptly",
    ],
  },
}

export function PredictionResults({ result, imageUrl, className }: PredictionResultsProps) {
  const tumorType = result.prediction as keyof typeof tumorInfo
  const info = tumorInfo[tumorType]
  const IconComponent = info.icon

  const sortedProbabilities = Object.entries(result.probabilities)
    .sort(([, a], [, b]) => b - a)
    .map(([type, prob]) => ({
      type: type === "notumor" ? "no tumor" : type.replace("_", " "),
      probability: prob,
      isTop: type === result.prediction,
    }))

  const downloadPDFReport = async () => {
    try {
      const pdf = new jsPDF()

      // Header
      pdf.setFontSize(20)
      pdf.setTextColor(16, 185, 129) // emerald-500
      pdf.text("MRI Brain Tumor Analysis Report", 20, 30)

      // Date and time
      pdf.setFontSize(10)
      pdf.setTextColor(100, 100, 100)
      pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, 40)

      // Patient section (placeholder)
      pdf.setFontSize(14)
      pdf.setTextColor(0, 0, 0)
      pdf.text("Patient Information", 20, 60)
      pdf.setFontSize(10)
      pdf.text("Patient ID: [To be filled]", 20, 70)
      pdf.text("Date of Scan: [To be filled]", 20, 80)

      // Analysis Results
      pdf.setFontSize(14)
      pdf.text("Analysis Results", 20, 100)

      pdf.setFontSize(12)
      pdf.setTextColor(16, 185, 129)
      const predictionText =
        result.prediction === "notumor"
          ? "No Tumor"
          : result.prediction.charAt(0).toUpperCase() + result.prediction.slice(1)
      pdf.text(`Prediction: ${predictionText}`, 20, 115)

      pdf.setTextColor(0, 0, 0)
      pdf.text(`Confidence: ${(result.confidence * 100).toFixed(1)}%`, 20, 125)

      // Probabilities
      pdf.setFontSize(12)
      pdf.text("Classification Probabilities:", 20, 145)

      let yPos = 155
      sortedProbabilities.forEach(({ type, probability }) => {
        pdf.setFontSize(10)
        pdf.text(`${type.charAt(0).toUpperCase() + type.slice(1)}: ${(probability * 100).toFixed(1)}%`, 25, yPos)
        yPos += 10
      })

      // Medical Information
      yPos += 10
      pdf.setFontSize(12)
      pdf.text("Medical Information:", 20, yPos)
      yPos += 10

      pdf.setFontSize(10)
      const description = info.description
      const splitDescription = pdf.splitTextToSize(description, 170)
      pdf.text(splitDescription, 20, yPos)
      yPos += splitDescription.length * 5 + 10

      // Recommendations
      pdf.setFontSize(12)
      pdf.text("Clinical Recommendations:", 20, yPos)
      yPos += 10

      info.recommendations.forEach((rec, index) => {
        pdf.setFontSize(10)
        const splitRec = pdf.splitTextToSize(`${index + 1}. ${rec}`, 170)
        pdf.text(splitRec, 20, yPos)
        yPos += splitRec.length * 5 + 5
      })

      // Disclaimer
      yPos += 10
      pdf.setFontSize(8)
      pdf.setTextColor(150, 150, 150)
      const disclaimer =
        "Important: This AI analysis is for informational purposes only and should not replace professional medical diagnosis. Always consult with qualified healthcare professionals for proper medical evaluation and treatment decisions."
      const splitDisclaimer = pdf.splitTextToSize(disclaimer, 170)
      pdf.text(splitDisclaimer, 20, yPos)

      // Add MRI image if available
      if (imageUrl) {
        try {
          // Create a new page for the image
          pdf.addPage()
          pdf.setFontSize(14)
          pdf.setTextColor(0, 0, 0)
          pdf.text("MRI Scan Image", 20, 30)

          // Convert image to base64 and add to PDF
          const img = new Image()
          img.crossOrigin = "anonymous"
          img.onload = () => {
            const canvas = document.createElement("canvas")
            const ctx = canvas.getContext("2d")
            canvas.width = img.width
            canvas.height = img.height
            ctx?.drawImage(img, 0, 0)
            const imgData = canvas.toDataURL("image/jpeg", 0.8)

            // Calculate dimensions to fit on page
            const maxWidth = 170
            const maxHeight = 200
            let { width, height } = img

            if (width > maxWidth) {
              height = (height * maxWidth) / width
              width = maxWidth
            }
            if (height > maxHeight) {
              width = (width * maxHeight) / height
              height = maxHeight
            }

            pdf.addImage(imgData, "JPEG", 20, 50, width, height)
            pdf.save(`MRI-Analysis-Report-${Date.now()}.pdf`)
          }
          img.src = imageUrl
        } catch (error) {
          console.error("Error adding image to PDF:", error)
          pdf.save(`MRI-Analysis-Report-${Date.now()}.pdf`)
        }
      } else {
        pdf.save(`MRI-Analysis-Report-${Date.now()}.pdf`)
      }
    } catch (error) {
      console.error("Error generating PDF:", error)
      // Fallback to JSON download
      downloadJSONReport()
    }
  }

  const downloadJSONReport = () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      prediction: result.prediction,
      confidence: result.confidence,
      probabilities: result.probabilities,
      recommendations: info.recommendations,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `mri-analysis-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className={cn("space-y-6 animate-fade-in", className)}>
      {/* Main Result Card */}
      <Card className={cn("border-2", info.borderColor, info.bgColor)}>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={cn("p-2 rounded-full", info.bgColor)}>
                <IconComponent className={cn("w-6 h-6", info.color)} />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-foreground">Analysis Complete</CardTitle>
                <p className="text-sm text-muted-foreground">AI-powered MRI classification results</p>
              </div>
            </div>
            <Badge
              variant={info.severity === "high" ? "destructive" : info.severity === "medium" ? "secondary" : "default"}
              className="text-xs font-medium"
            >
              {info.severity === "high" ? "High Priority" : info.severity === "medium" ? "Monitor" : "Normal"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Primary Prediction */}
          <div className="text-center p-6 bg-background/50 rounded-lg border">
            <h3 className="text-2xl font-bold text-foreground mb-2 capitalize">
              {result.prediction === "notumor" ? "No Tumor" : result.prediction.replace("_", " ")}
            </h3>
            <div className="flex items-center justify-center space-x-2 mb-4">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-lg font-semibold text-primary">
                {(result.confidence * 100).toFixed(1)}% Confidence
              </span>
            </div>
            <Progress value={result.confidence * 100} className="w-full max-w-md mx-auto h-3" />
          </div>

          {/* Description */}
          <div className="p-4 bg-background/30 rounded-lg border border-border/50">
            <h4 className="font-semibold text-foreground mb-2 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-primary" />
              Medical Information
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{info.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Probabilities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Activity className="w-5 h-5 mr-2 text-primary" />
            Detailed Classification Probabilities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedProbabilities.map(({ type, probability, isTop }) => (
              <div key={type} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span
                    className={cn(
                      "text-sm font-medium capitalize",
                      isTop ? "text-primary font-semibold" : "text-foreground",
                    )}
                  >
                    {type}
                  </span>
                  <span className={cn("text-sm font-mono", isTop ? "text-primary font-bold" : "text-muted-foreground")}>
                    {(probability * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress value={probability * 100} className={cn("h-2", isTop && "bg-primary/20")} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <CheckCircle className="w-5 h-5 mr-2 text-primary" />
            Clinical Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {info.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-card/50 rounded-lg border border-border/50">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-primary">{index + 1}</span>
                </div>
                <p className="text-sm text-foreground leading-relaxed">{recommendation}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-muted/50 rounded-lg border border-border/50">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Important:</strong> This AI analysis is for informational purposes only and should not replace
              professional medical diagnosis. Always consult with qualified healthcare professionals for proper medical
              evaluation and treatment decisions.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button onClick={downloadPDFReport} className="flex-1 bg-primary hover:bg-primary/90">
          <Download className="w-4 h-4 mr-2" />
          Download PDF Report
        </Button>
        <Button
          variant="outline"
          className="flex-1 hover:bg-primary/5 bg-transparent"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: "MRI Analysis Results",
                text: `MRI analysis detected: ${result.prediction === "notumor" ? "No Tumor" : result.prediction.replace("_", " ")} with ${(result.confidence * 100).toFixed(1)}% confidence`,
              })
            }
          }}
        >
          <Share2 className="w-4 h-4 mr-2" />
          Share Results
        </Button>
      </div>
    </div>
  )
}
