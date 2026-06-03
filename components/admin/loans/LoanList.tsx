"use client"

import { apiResponse, apiUrl, zApiResponse } from "@/lib/api"
import { zLoan } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import z from "zod"

export default function LoanList() {
  const loanQuery = useQuery({
    queryKey: ["loans"],
    queryFn: () =>
      fetch(apiUrl("/library/loans")).then(zApiResponse(z.array(zLoan))),
  })

  return <div></div>
}
