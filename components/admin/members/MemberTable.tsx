"use client"

import DataTable from "@/components/table/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { AuthStatus, useAuth } from "@/hooks/auth"
import useDebounce from "@/hooks/useDebounce"
import { apiJsonBody, apiResponse, apiUrl, zApiResponse } from "@/lib/api"
import { zMemberStatus } from "@/lib/domain/library"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ColumnDef } from "@tanstack/react-table"
import {
  CircleCheckBigIcon,
  GavelIcon,
  PencilIcon,
  SearchIcon,
  UserRoundMinusIcon,
  UserRoundPlusIcon,
} from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import z from "zod"

export default function MemberTable() {
  const auth = useAuth()
  const query = useSearchParams()
  const [search, setSearch] = useState(query.get("q") ?? "")
  const debouncedSearch = useDebounce(search, 250)

  const queryClient = useQueryClient()

  const membersQuery = useQuery({
    queryKey: ["members", debouncedSearch],
    queryFn: () =>
      fetch(apiUrl(`/members?search=${debouncedSearch}`), { credentials: "include" }).then(
        zApiResponse(z.array(zMemberStatus))
      ),
  })

  interface MemberEditMutationProps {
    memberId: string
    role: string
  }

  const memberEditMutation = useMutation({
    mutationFn: ({ memberId, ...body }: MemberEditMutationProps) =>
      fetch(apiUrl(`/members/${memberId}`), {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: apiJsonBody(body),
      }).then(apiResponse),
    onMutate: () => {
      const toastId = toast.loading("Editing selected member")

      return { toastId }
    },
    onSuccess: (_res, _data, { toastId }) => {
      toast.success("Successfully altered member details", { id: toastId })
    },
    onError: (err: any, _, ctx) => {
      if (ctx) {
        toast.error(err.body.title, {
          id: ctx.toastId,
          description: err.body.detail,
        })
      }
    },
    onSettled: () => {
      queryClient.refetchQueries({ queryKey: ["members"] })
    },
  })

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
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  <CircleCheckBigIcon className="inline-block size-4" /> Active
                </Badge>
              </div>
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
              <div className="flex items-center gap-2">
                <Badge className="bg-green-500/20! text-green-500">
                  Administrator
                </Badge>{" "}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    disabled={
                      auth.state.status === AuthStatus.Authenticated
                        ? auth.state.member.id === row.original.member.id
                        : true
                    }
                  >
                    <Button
                      size="icon-xs"
                      className="cursor-pointer"
                      variant="outline"
                      aria-label="Edit user role"
                    >
                      <PencilIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Manage User Role</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => {
                          memberEditMutation.mutate({
                            memberId: row.original.member.id,
                            role: "Librarian",
                          })
                        }}
                        variant="destructive"
                      >
                        <UserRoundMinusIcon /> Demote to Librarian
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
          case "Librarian":
            return (
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-500/20! text-blue-500">
                  Librarian
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    disabled={
                      auth.state.status === AuthStatus.Authenticated
                        ? auth.state.member.id === row.original.member.id
                        : true
                    }
                  >
                    <Button
                      size="icon-xs"
                      className="cursor-pointer"
                      variant="outline"
                      aria-label="Edit user role"
                    >
                      <PencilIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Manage User Role</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => {
                          memberEditMutation.mutate({
                            memberId: row.original.member.id,
                            role: "Patron",
                          })
                        }}
                        variant="destructive"
                      >
                        <UserRoundMinusIcon /> Demote to Patron
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          memberEditMutation.mutate({
                            memberId: row.original.member.id,
                            role: "Administrator",
                          })
                        }}
                      >
                        <UserRoundPlusIcon /> Promote to Administrator
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
          case "Patron":
            return (
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Patron</Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    disabled={
                      auth.state.status === AuthStatus.Authenticated
                        ? auth.state.member.id === row.original.member.id
                        : true
                    }
                  >
                    <Button
                      size="icon-xs"
                      className="cursor-pointer"
                      variant="outline"
                      aria-label="Edit user role"
                    >
                      <PencilIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Manage User Role</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => {
                          memberEditMutation.mutate({
                            memberId: row.original.member.id,
                            role: "Librarian",
                          })
                        }}
                      >
                        <UserRoundPlusIcon /> Promote to Librarian
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
        }
      },
    },
  ]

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
