"use client"

import LoanForm from "@/components/forms/LoanForm"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useState } from "react"

export default function LoanCollapsible() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border-b p-2">
        <CollapsibleTrigger asChild className="w-full">
          <Button variant="outline" size="lg" className="w-full">{isOpen ? "Close" : "Open"} Loan Form</Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <div className="border-b p-4">
          <Card>
            <CardHeader>
              <CardTitle>Issue a new Loan</CardTitle>
              <CardDescription>
                Issue a loan to a member of the library
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LoanForm />
            </CardContent>
          </Card>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
