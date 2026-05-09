"use client"

import Link from "next/link"
import { useAuth } from "../providers/AuthProvider"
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
import { useMutation } from "@tanstack/react-query"
import { apiUrl } from "@/lib/api"
import { LogOut } from "lucide-react"
import { Spinner } from "../ui/spinner"

export default function LoginButton() {
  const logOutMutation = useMutation({
    mutationFn: () => fetch(apiUrl("/auth/logout")),
  })

  const auth = useAuth()

  if (!auth || "status" in auth)
    return (
      <Button asChild disabled={auth !== null && "status" in auth}>
        <Link href="/login">
          {auth !== null && "status" in auth && <Spinner />} Log In
        </Link>
      </Button>
    )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {!auth || "status" in auth ? (
          <Button asChild disabled={auth !== null && "status" in auth}>
            <Link href="/login">
              {auth !== null && "status" in auth && <Spinner />} Log In
            </Link>
          </Button>
        ) : (
          <Button variant="ghost" size="lg">
            <Avatar className="h-7 w-7">
              <AvatarFallback>
                {auth.member.firstName[0]}
                {auth.member.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-xs leading-tight">
              <span className="truncate font-medium">
                {auth.member.firstName} {auth.member.lastName}
              </span>
              <span className="truncate text-xs font-normal">
                {auth.member.id}
              </span>
            </div>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-44" side="left">
        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
        </DropdownMenuGroup>
        {auth.member.role !== "Patron" && (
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
