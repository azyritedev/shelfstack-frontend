"use client"

import { apiUrl, zApiResponse } from "@/lib/api"
import { zLoan } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import z from "zod"
import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookIcon, ScanBarcodeIcon, UserRoundIcon } from "lucide-react"
import Link from "next/link"
import DataTable from "@/components/table/DataTable"
import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldContent, FieldTitle } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

const columnDef: ColumnDef<z.infer<typeof zLoan>>[] = [
  {
    accessorKey: "id",
    header: "Loan ID",
  },
  {
    accessorKey: "bookCopy.book.title",
    header: "Book",
    cell: ({ row }) => {
      const book = row.original.bookCopy.book
      const copyId = row.original.bookCopy.id

      return (
        <div>
          <Button variant="link" className="pl-0" asChild>
            <Link href={`/admin/catalogue?q=${book.title}`}>
              <BookIcon /> {book.title}
            </Link>
          </Button>
          <p className="font-mono text-xs leading-tight text-muted-foreground">
            Book Barcode <ScanBarcodeIcon className="inline size-4" /> {copyId}
          </p>
        </div>
      )
    },
  },
  {
    accessorKey: "member",
    header: "Member",
    cell: ({ row }) => {
      const member = row.original.member

      return (
        <Button variant="link" className="pl-0" asChild>
          <Link
            href={`/admin/members/?q=${member.firstName} ${member.lastName}`}
          >
            <UserRoundIcon />
            {member.firstName} {member.lastName}
          </Link>
        </Button>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Loan Status",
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

      return (
        <Badge
          variant={
            date.getTime() < new Date().getTime() &&
            row.getValue("status") === "Borrowed"
              ? "destructive"
              : "secondary"
          }
        >
          {date.toLocaleString()}
        </Badge>
      )
    },
  },
  {
    accessorKey: "renewCount",
    header: "№ Renews",
  },
]

export default function LoanTable() {
  const [showReturned, setShowReturned] = useState(false)

  const loanQuery = useQuery({
    queryKey: ["loans", showReturned],
    queryFn: () =>
      fetch(apiUrl(`/library/loans${showReturned ? "?returned=true" : ""}`), {
        credentials: "include",
      }).then(zApiResponse(z.array(zLoan))),
  })

  if (!loanQuery.data || loanQuery.isLoading) {
    return (
      <div>
        {" "}
        <div className="mb-3">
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
        <div className="flex items-center gap-2 border p-4 text-sm">
          <Spinner /> <span>Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3">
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
      <div>
        <DataTable data={loanQuery.data} columns={columnDef} />
      </div>
    </div>
  )
}
