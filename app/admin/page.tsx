import ManagementText from "@/components/admin/ManagementText"
import { PanelLeftIcon } from "lucide-react"

export default function AdminHomePage() {

  return (
    <div className="flex w-full flex-col">
      <div className="border-b p-6 lg:px-8">
        <h1 className="text-xl font-bold">
          Shelfstack Library Management System
        </h1>
        <p className="leading-tight text-muted-foreground">
          Management Interface
        </p>
      </div>
      <div className="mt-4 mx-6">
        <ManagementText/>
        <p className="text-sm">
          Welcome to the Shelfstack Library Management System. Use the sidebar
          (the <PanelLeftIcon className="inline-block size-4" /> icon near the
          top) to access the functions of the library.
        </p>
      </div>
    </div>
  )
}
