import { useAuth } from "@/components/providers/AuthProvider"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"

export default function MeSidebar() {
  const auth = useAuth()

  return (
    <div className="flex flex-col gap-4 bg-secondary p-4">
      <div>
        <span className="text-xs text-muted-foreground">My Books</span>
        
      </div>
      <div>
        <span className="text-xs text-muted-foreground">My Account</span>
      </div>
      <div className="mt-auto w-full">
        <Button variant="destructive">
          <LogOut /> Log Out
        </Button>
      </div>
    </div>
  )
}
