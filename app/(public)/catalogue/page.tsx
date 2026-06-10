import ChildCatalogue from "@/components/ChildCatalogue"
import { Suspense } from "react"

export default function CataloguePage() {
  return (
    <Suspense>
      <ChildCatalogue />
    </Suspense>
  )
}
