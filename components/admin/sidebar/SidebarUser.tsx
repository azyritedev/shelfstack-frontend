"use client"

import { useAuth } from "@/components/providers/AuthProvider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Member } from "@/lib/domain/auth"
import { ChevronsUpDown, LogOut } from "lucide-react"
import { redirect } from "next/navigation"
import { useEffect } from "react"

function UserBlock({ member }: { member?: Member }) {
  return (
    <>
      <Avatar className="h-8 w-8">
        <AvatarFallback>
          {member?.firstName[0]}
          {member?.lastName[0]}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">
          {member?.firstName} {member?.lastName}
        </span>
        <span className="truncate text-xs">{member?.id}</span>
      </div>
    </>
  )
}

export default function SidebarUser() {
  const auth = useAuth()

  if (!auth) redirect("/login")

  useEffect(() => {
    if (!auth) redirect("/login")
  }, [auth])

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" disabled={"status" in auth}>
              <UserBlock member={"member" in auth ? auth.member : undefined} />
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 p-2 text-left text-sm">
                <UserBlock
                  member={"member" in auth ? auth.member : undefined}
                />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup></DropdownMenuGroup>
            <DropdownMenuSeparator />
            {"member" in auth && (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => auth.logOut()}
              >
                <LogOut />
                Log Out
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
