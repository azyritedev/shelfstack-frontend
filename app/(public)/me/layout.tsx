"use client"

import CatalogueSearch from "@/components/forms/CatalogueSearch"
import MeSidebar from "@/components/me/sidebar/MeSidebar"
import { useAuth } from "@/components/providers/AuthProvider"
import { redirect } from "next/navigation"

export default function MeLayout({ children }: React.PropsWithChildren) {
  const auth = useAuth()

  if (!auth) redirect("/login")

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center bg-secondary p-8 px-12">
        <div className="flex-1">
          <span className="text-lg leading-tight font-bold">Good MORNING,</span>
          <br />
          <span className="text-lg leading-tight">
            {"member" in auth &&
              `${auth.member.firstName} ${auth.member.lastName}`}
          </span>
        </div>
        <div>
          <CatalogueSearch />
        </div>
      </div>
      <div className="flex-1 flex flex-row h-full">
        <MeSidebar />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
