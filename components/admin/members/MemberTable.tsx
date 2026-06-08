"use client"

import DataTable from "@/components/table/DataTable"
import { Badge } from "@/components/ui/badge"
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import useDebounce from "@/hooks/useDebounce"
import { apiUrl, zApiResponse } from "@/lib/api"
import { zMemberStatus } from "@/lib/domain/library"
import { useQuery } from "@tanstack/react-query"
import { ColumnDef } from "@tanstack/react-table"
import { CircleCheckBigIcon, GavelIcon, SearchIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import z from "zod"

const columnDef: ColumnDef<z.infer<typeof zMemberStatus>>[] = [
  {
    accessorKey: "member.id",
    header: "ID",
    cell: ({ row }) => (
      <span className="font-mono">{row.original.member.id}</span>
    ),
  },
  {
    accessorKey: "member.firstName",
    header: "First Name",
  },
  {
    accessorKey: "member.lastName",
    header: "Last Name",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      switch (row.original.status) {
        case "Ok":
          return (
            <Badge variant="secondary">
              <CircleCheckBigIcon className="inline-block size-4" /> Active
            </Badge>
          )
        case "Suspended":
          return (
            <Badge variant="destructive">
              <GavelIcon className="inline-block size-4" /> Suspended
            </Badge>
          )
      }
    },
  },
  {
    accessorKey: "member.role",
    header: "Role",
    cell: ({ row }) => {
      switch (row.original.member.role) {
        case "Administrator":
          return (
            <Badge className="bg-green-500/20 text-green-500">
              Administrator
            </Badge>
          )
        case "Librarian":
          return (
            <Badge className="bg-blue-500/20 text-blue-500">Librarian</Badge>
          )
        case "Patron":
          return <Badge variant="secondary">Patron</Badge>
      }
    },
  },
]

export default function MemberTable() {
  const query = useSearchParams()
  const [search, setSearch] = useState(query.get("q") ?? "")
  const debouncedSearch = useDebounce(search, 250)

  const membersQuery = useQuery({
    queryKey: ["members", debouncedSearch],
    queryFn: () =>
      fetch(apiUrl(`/members?search=${debouncedSearch}`)).then(
        zApiResponse(z.array(zMemberStatus))
      ),
  })

  return (
    <div>
      <div className="mx-2 mb-4 md:mx-6">
        <InputGroup>
          <InputGroupInput
            placeholder="Search the directory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              className="inline-flex items-center"
              variant="default"
              disabled={membersQuery.isLoading}
              role="button"
            >
              <SearchIcon /> Search
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div>
        <DataTable
          isLoading={membersQuery.isLoading}
          data={membersQuery.data ?? []}
          columns={columnDef}
        />
      </div>
    </div>
  )
}
