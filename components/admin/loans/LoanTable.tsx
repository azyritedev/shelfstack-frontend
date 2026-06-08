"use client"

import { apiUrl, zApiResponse } from "@/lib/api"
import { zLoan } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import z from "zod"
import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookIcon, UserRoundIcon } from "lucide-react"
import Link from "next/link"
import DataTable from "@/components/table/DataTable"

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

      return (
        <Button variant="link" className="pl-0" asChild>
          <Link href={`/admin/catalogue?q=${book.title}`}>
            <BookIcon /> {book.title}
          </Link>
        </Button>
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
          <Link href={`/admin/members/?q=${member.firstName} ${member.lastName}`}>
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
            date.getTime() < new Date().getTime() ? "destructive" : "secondary"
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
  const loanQuery = useQuery({
    queryKey: ["loans"],
    queryFn: () =>
      fetch(apiUrl("/library/loans")).then(zApiResponse(z.array(zLoan))),
  })

  if (!loanQuery.data || loanQuery.isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <DataTable data={loanQuery.data} columns={columnDef} />
    </div>
  )
}
