"use client"

import { apiUrl, zApiResponse } from "@/lib/api"
import { zLoan } from "@/lib/domain/library"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import z from "zod"
import { Button } from "../ui/button"
import { BookIcon, ClockAlertIcon, HourglassIcon } from "lucide-react"
import { Badge } from "../ui/badge"
import DataTable from "../table/DataTable"
import { useMemo, useState } from "react"
import { Field, FieldContent, FieldTitle } from "../ui/field"
import { Checkbox } from "../ui/checkbox"
import { Spinner } from "../ui/spinner"
import { toast } from "sonner"

export default function MyLoansTable() {
  const queryClient = useQueryClient()
  const [showReturned, setShowReturned] = useState(false)

  const loanQuery = useQuery({
    queryKey: ["loans", showReturned],
    queryFn: () =>
      fetch(
        apiUrl(`/members/me/loans${showReturned ? "?returned=true" : ""}`), { credentials: "include" }
      ).then(zApiResponse(z.array(zLoan))),
  })

  const renewMutation = useMutation({
    mutationFn: (loanId: string) =>
      fetch(apiUrl(`/library/loans/${loanId}/renew`), {
        method: "POST",
        credentials: "include",
      }),
    onMutate: () => {
      const toastId = toast.loading("Submitting request to renew")

      return { toastId }
    },
    onSuccess: (_res, _data, { toastId }) => {
      toast.success("Renewed book successfully", { id: toastId })
    },
    onSettled: () => {
      queryClient.refetchQueries({ queryKey: ["loans"] })
    },
  })

  const loanCount = useMemo(() => {
    if (!loanQuery.data) return 0
    return loanQuery.data.reduce(
      (acc, l) => (l.status === "Borrowed" ? acc + 1 : acc),
      0
    )
  }, [loanQuery.data])

  const columnDef: ColumnDef<z.infer<typeof zLoan>>[] = [
    {
      accessorKey: "bookCopy.book.title",
      header: "Book",
      cell: ({ row }) => {
        const book = row.original.bookCopy.book

        return (
          <>
            <Button variant="link" className="pl-0" asChild>
              <Link href={`/catalogue?q=${book.title}`}>
                <BookIcon /> {book.title}
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              {book.authors
                .map((a) => `${a.firstName} ${a.lastName}`)
                .join(", ")}
            </p>
          </>
        )
      },
    },
    {
      accessorKey: "status",
      header: "Loan Status",
      cell: ({ row }) => {
        const status: string = row.getValue("status")

        if (status === "Borrowed") return <b>{status}</b>
        else return <p>{status}</p>
      },
    },
    {
      accessorKey: "createdAt",
      header: "Loan Timestamp",
      cell: ({ row }) => {
        const date: Date = row.getValue("createdAt")

        return <Badge variant="secondary">{date.toLocaleString()}</Badge>
      },
    },
    {
      accessorKey: "dueAt",
      header: "Due At",
      cell: ({ row }) => {
        const date: Date = row.getValue("dueAt")
        const overdue = date.getTime() < new Date().getTime()
        const daysRemaining = Math.round(
          (date.getTime() - new Date().getTime()) / (24 * 60 * 60 * 1000)
        )

        if (row.original.status === "Returned") return <span>—</span>

        return (
          <div className="flex items-center gap-2">
            {overdue && (
              <Badge variant="destructive">
                <ClockAlertIcon /> Overdue
              </Badge>
            )}
            {!overdue && (
              <Badge variant="secondary">
                <HourglassIcon /> {daysRemaining} days left
              </Badge>
            )}
            <Badge variant={overdue ? "destructive" : "secondary"}>
              {date.toLocaleDateString()}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: "renewCount",
      header: "№ Renews",
      cell: ({ row }) => {
        const renewCount: number = row.getValue("renewCount")
        return (
          <div className="flex items-center gap-2">
            <span>{renewCount}</span>
            {row.original.status === "Borrowed" && (
              <Button
                disabled={renewCount >= 3 || renewMutation.isPending}
                size="xs"
                onClick={() => {
                  renewMutation.mutate(row.original.id)
                }}
              >
                {renewMutation.isPending && <Spinner className="size-4" />}
                Renew Now
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  if (loanQuery.isLoading || !loanQuery.data) {
    return <div></div>
  }

  return (
    <div>
      <div className="">
        <p className="text-xs text-muted-foreground">
          You have <b>{loanCount}</b> current loan{loanCount > 1 ? "s" : ""}
        </p>
      </div>
      <div className="mt-2 mb-3">
        <Field orientation="horizontal">
          <Checkbox
            id="show-checked"
            checked={showReturned}
            onCheckedChange={(v) =>
              setShowReturned(v === "indeterminate" ? false : v)
            }
          />
          <FieldContent>
            <FieldTitle>Show returned loans</FieldTitle>
          </FieldContent>
        </Field>
      </div>
      <div className="mt-2">
        <DataTable data={loanQuery.data} columns={columnDef} />
      </div>
    </div>
  )
}
