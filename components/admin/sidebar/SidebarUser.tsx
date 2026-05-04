"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { apiUrl, apiResponse, ApiError } from "@/lib/api"
import { Member } from "@/lib/domain/auth"
import { useQuery } from "@tanstack/react-query"
import { redirect } from "next/navigation"
import { useEffect } from "react"
import { toast } from "sonner"

export default function SidebarUser() {
  const whoamiQuery = useQuery({
    queryKey: ["whoami"],
    queryFn: () => fetch(apiUrl("/auth/whoami")).then(apiResponse<Member>),
    retry: (failureCount, error: ApiError) => {
      if (failureCount >= 3 || error.res.status === 401) return false
      return true
    },
  })

  useEffect(() => {
    if (whoamiQuery.status === "error") {
      toast.error(whoamiQuery.error.body.title)
      redirect("/login")
    }
  }, [whoamiQuery.error, whoamiQuery.status])

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg">
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              {whoamiQuery.data?.firstName[0]}
              {whoamiQuery.data?.lastName[0]}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {whoamiQuery.data?.firstName} {whoamiQuery.data?.lastName}
            </span>
            <span className="truncate text-xs">{whoamiQuery.data?.id}</span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
