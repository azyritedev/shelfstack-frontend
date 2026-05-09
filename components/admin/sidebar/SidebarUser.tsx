"use client"

import { AuthState, AuthStatus, useAuth } from "@/hooks/auth"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { ChevronsUpDown, LogOut } from "lucide-react"
import { redirect } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"

function UserBlock({ state }: { state: AuthState }) {
  if (state.status !== AuthStatus.Authenticated) {
    // Return skeleton. Redirect to /login is the responsibility of the
    // parent element here.
    return (
      <>
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="grid flex-1 gap-1.5 text-left text-sm leading-tight">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-2.5 w-24" />
        </div>
      </>
    )
  }

  return (
    <>
      <Avatar className="h-8 w-8">
        <AvatarFallback>
          {state.member.firstName[0]}
          {state.member.lastName[0]}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">
          {state.member.firstName} {state.member.lastName}
        </span>
        <span className="truncate text-xs">{state.member.id}</span>
      </div>
    </>
  )
}

export default function SidebarUser() {
  const auth = useAuth()

  if (auth.state.status === AuthStatus.Unauthenticated) redirect("/login")

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" disabled={auth.state.status !== AuthStatus.Authenticated}>
              <UserBlock state={auth.state} />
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
                <UserBlock state={auth.state} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup></DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => auth.logOut()}
            >
              <LogOut />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
