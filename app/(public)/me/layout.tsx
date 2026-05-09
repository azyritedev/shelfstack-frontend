"use client"

import CatalogueSearch from "@/components/forms/CatalogueSearch"
import MeSidebar from "@/components/me/sidebar/MeSidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { AuthStatus, useAuth } from "@/hooks/auth"
import { redirect } from "next/navigation"

export default function MeLayout({ children }: React.PropsWithChildren) {
  const auth = useAuth()

  if (auth.state.status === AuthStatus.Unauthenticated) redirect("/login")

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center bg-secondary p-8 px-12">
        <div className="flex-1">
          <span className="text-lg leading-tight font-bold">Good MORNING,</span>
          <br />
          <span className="text-lg leading-tight">
            {auth.state.status === AuthStatus.Loading ? (
              <Skeleton className="h-5 w-36" />
            ) : (
              `${auth.state.member.firstName} ${auth.state.member.lastName}`
            )}
          </span>
        </div>
        <div>
          <CatalogueSearch />
        </div>
      </div>
      <div className="flex h-full flex-1 flex-row">
        <MeSidebar />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
