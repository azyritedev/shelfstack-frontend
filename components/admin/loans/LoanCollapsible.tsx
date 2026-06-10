"use client"

import LoanForm from "@/components/forms/LoanForm"
import ReturnsForm from "@/components/forms/ReturnsForm"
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
  const [createIsOpen, setCreateIsOpen] = useState(false)
  const [returnIsOpen, setReturnIsOpen] = useState(false)

  return (
    <>
      <Collapsible open={createIsOpen} onOpenChange={setCreateIsOpen}>
        <div className="border-b p-2">
          <CollapsibleTrigger asChild className="w-full">
            <Button variant="outline" size="lg" className="w-full">
              {createIsOpen ? "Close" : "Open"} Loan Form
            </Button>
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
      <Collapsible open={returnIsOpen} onOpenChange={setReturnIsOpen}>
        <div className="border-b p-2">
          <CollapsibleTrigger asChild className="w-full">
            <Button variant="outline" size="lg" className="w-full">
              {returnIsOpen ? "Close" : "Open"} Returns Form
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent>
          <div className="border-b p-4">
            <ReturnsForm />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </>
  )
}
