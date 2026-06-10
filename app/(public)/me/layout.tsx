"use client"

import CatalogueSearch from "@/components/forms/CatalogueSearch"
import MeSidebar, { ME_SIDEBAR_LINKS } from "@/components/me/sidebar/MeSidebar"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { AuthStatus, useAuth } from "@/hooks/auth"
import useTimeOfDay from "@/hooks/timeofday"
import Link from "next/link"
import { redirect, usePathname } from "next/navigation"

export default function MeLayout({ children }: React.PropsWithChildren) {
  const auth = useAuth()
  const tod = useTimeOfDay()
  const pathname = usePathname()

  const groupName = ME_SIDEBAR_LINKS.find((g) =>
    g.links.some((l) => l.href === pathname)
  )?.name
  // smarter way than finding category -> then finding link again
  const pageName = ME_SIDEBAR_LINKS.reduce(
    // initially a is a false-y value so when no link is found the accumulator continues
    // to be "", but when a value is found it takes precedence over the empty string
    // becoming assigned to the accumulator.
    //
    // a || ?.title causes issues with typescript, in reality an undefined value
    // the optional chaining would only occur if no matches were found which shouldn't
    // happen. doing this with the .find() call first "wastes" computing power even when
    // our requested page has already been found (and assigned to a) but it avoids a messier
    // solution
    (a, g) => g.links.find((l) => l.href === pathname)?.title || a,
    ""
  )

  if (auth.state.status === AuthStatus.Unauthenticated) redirect("/login")

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col md:flex-row gap-8 md:gap-4 md:items-center border-b bg-sidebar p-8 px-12">
        <div className="flex-1">
          <span className="text-lg leading-tight font-bold">Good {tod},</span>
          <br />
          <span className="text-lg leading-tight">
            {auth.state.status === AuthStatus.Loading ? (
              <Skeleton className="mt-1 h-5 w-36" />
            ) : (
              `${auth.state.member.firstName} ${auth.state.member.lastName}`
            )}
          </span>
        </div>
        <div>
          <CatalogueSearch />
        </div>
      </div>
      <SidebarProvider>
        <MeSidebar />
        <SidebarInset>
          <header className="flex h-12 shrink-0 items-center gap-2 border-b bg-sidebar">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-1" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink asChild>
                      <Link href="/me">{groupName}</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{pageName}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
