"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { apiUrl, zApiResponse } from "@/lib/api"
import { zLoan } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import { CopyIcon, HashIcon } from "lucide-react"
import z from "zod"

export default function LoanList() {
  const loanQuery = useQuery({
    queryKey: ["loans"],
    queryFn: () =>
      fetch(apiUrl("/library/loans")).then(zApiResponse(z.array(zLoan))),
  })

  return (
    <div className="">
      <div className="mb-2 border-b p-2"></div>
      <div className="ml-4 mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {loanQuery.data?.map((loan) => (
          <Card size="sm" key={loan.id}>
            <CardHeader>
              <CardTitle>Loan </CardTitle>
              <CardDescription>

              </CardDescription>
            </CardHeader>
            <CardContent></CardContent>
            <CardFooter>
              <div className="mt-auto">
                   <span>
                    <HashIcon className="inline-block size-4 text-muted-foreground" />{" "}
                    Loan ID
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => navigator.clipboard.writeText(loan.id)}
                        variant="ghost"
                        className="cursor-pointer"
                        size="xs"
                      >
                        <span className="font-mono">
                          <CopyIcon className="inline-block" /> {loan.id}
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p>Click to copy</p>
                    </TooltipContent>
                  </Tooltip>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
