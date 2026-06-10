import MemberTable from "@/components/admin/members/MemberTable"
import { Suspense } from "react"

export default function MembersDirectoryPage() {
  return (
    <div className="flex w-full flex-col">
      <div className="border-b p-4 lg:px-6">
        <h1 className="text-lg font-bold">Member Directory</h1>
        <p className="text-sm leading-tight text-muted-foreground">
          Look up and manage the library&apos;s patrons.
        </p>
      </div>
      <div className="grid grid-cols-1 border-b">
        <div></div>
        <div className="p-4">
          <Suspense>
          <MemberTable /></Suspense>
        </div>
      </div>
    </div>
  )
}
