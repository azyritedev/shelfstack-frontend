"use client"

import { AuthStatus, useAuth } from "@/hooks/auth"
import { Skeleton } from "../ui/skeleton"
import Barcode from "react-barcode"

export default function MyLibraryCard() {
  const auth = useAuth()

  if (auth.state.status !== AuthStatus.Authenticated)
    return <Skeleton className="h-64 max-w-96" />

  return (
    <div className="flex max-w-96 flex-col items-center justify-center border bg-secondary p-8">
      <div className="mb-4 text-center">
        <p className="font-bold">Library Card</p>
        <p className="text-sm leading-tight uppercase">
          {auth.state.member.firstName} {auth.state.member.lastName}
        </p>
      </div>
      <Barcode
        value={auth.state.member.id}
        fontSize={0}
        lineColor="var(--foreground)"
        background="var(--secondary)"
      />
      <p className="mt-1 font-mono text-xs">{auth.state.member.id}</p>
    </div>
  )
}
