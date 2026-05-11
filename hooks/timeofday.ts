"use client"

import { useEffect, useState } from "react"

function timeOfDay() {
  const hour = new Date().getHours()

  if (hour >= 5 && hour <= 11) return "Morning" // 0500 - 1159
  if (hour > 11 && hour <= 17) return "Afternoon" // 1200 - 1759
  if (hour > 17 && hour < 22) return "Evening" // 1800 - 2259
  return "Day" // Default is "Good Day," // 2300 - 0499
}

export default function useTimeOfDay() {
  const [tod, setTod] = useState("Day")

  useEffect(() => {
    setTod(timeOfDay())
  }, [])

  return tod
}
