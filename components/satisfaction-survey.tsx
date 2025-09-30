"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function SatisfactionSurvey() {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    // En una aplicación real, aquí enviarías la calificación a tu backend.
    console.log(`Survey submitted with rating: ${rating}`)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="text-center p-6 bg-green-50 border border-green-200 rounded-lg mt-8">
        <h3 className="text-lg font-semibold text-green-800">¡Gracias por tus comentarios!</h3>
        <p className="text-green-700">Valoramos tu opinión.</p>
      </div>
    )
  }

  return (
    <div className="p-6 border-t mt-8">
      <h3 className="text-lg font-semibold text-center mb-4">¿Cómo calificarías tu experiencia?</h3>
      <div className="flex justify-center items-center gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "w-8 h-8 cursor-pointer transition-colors",
              hoverRating >= star || rating >= star ? "text-yellow-400 fill-yellow-400" : "text-gray-300",
            )}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => setRating(star)}
          />
        ))}
      </div>
      <div className="text-center">
        <Button onClick={handleSubmit} disabled={rating === 0}>
          Enviar Calificación
        </Button>
      </div>
    </div>
  )
}
