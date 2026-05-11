"use client"

import Link from "next/link"
import { AuthStatus, useAuth } from "@/hooks/auth"
import { Button } from "../ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { LogOut } from "lucide-react"
import { Spinner } from "../ui/spinner"

export default function LoginButton() {
  const auth = useAuth()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={auth.state.status !== AuthStatus.Authenticated}>
        {auth.state.status !== AuthStatus.Authenticated ? (
          <Button asChild disabled={auth.state.status === AuthStatus.Loading}>
            <Link href="/login">
              {auth.state.status === AuthStatus.Loading && <Spinner />} Log In
            </Link>
          </Button>
        ) : (
          <Button variant="ghost" size="lg">
            <Avatar className="h-7 w-7">
              <AvatarFallback>
                {auth.state.member.firstName[0]}
                {auth.state.member.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-xs leading-tight">
              <span className="truncate font-medium">
                {auth.state.member.firstName} {auth.state.member.lastName}
              </span>
              <span className="truncate text-xs font-normal">
                {auth.state.member.id}
              </span>
            </div>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-44" side="left">
        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link href="/me">My Dashboard</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {auth.state.status === AuthStatus.Authenticated &&
          auth.state.member.role !== "Patron" && (
            <DropdownMenuGroup>
              <DropdownMenuLabel>Library Management</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/admin">Management Interface</Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          )}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive" onClick={() => auth.logOut()}>
            <LogOut />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
