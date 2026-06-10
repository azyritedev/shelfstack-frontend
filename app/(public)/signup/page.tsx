import SignupForm from "@/components/forms/SignupForm"
import { UserPlusIcon } from "lucide-react"

export default function SignupPage() {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <span className="flex items-center gap-2 font-medium">
            <div className="flex size-6 items-center justify-center rounded-md bg-foreground text-background">
              <UserPlusIcon className="size-4" />
            </div>
            Sign Up
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <SignupForm />
          </div>
        </div>
      </div>
      <div className="topo-bg-light dark:topo-bg-dark relative hidden bg-muted lg:block"></div>
    </div>
  )
}
