import { AuthStatus, useAuth } from "@/hooks/auth"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import {
  BookMarked,
  BookUp2,
  Home,
  IdCard,
  LogOut,
  LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

interface SidebarLink {
  title: string
  href: string
  icon: LucideIcon
}

interface SidebarGroupDefinition {
  name: string
  links: SidebarLink[]
}

export const ME_SIDEBAR_LINKS: SidebarGroupDefinition[] = [
  {
    name: "My Dashboard",
    links: [
      {
        title: "Home",
        href: "/me",
        icon: Home,
      },
    ],
  },
  {
    name: "My Books",
    links: [
      {
        title: "My Loans",
        href: "/me/loans",
        icon: BookUp2,
      },
      {
        title: "My Reserves",
        href: "/me/reserves",
        icon: BookMarked,
      },
    ],
  },
  {
    name: "My Account",
    links: [
      {
        title: "My Card",
        href: "/me/card",
        icon: IdCard,
      },
    ],
  },
]

export default function MeSidebar() {
  const auth = useAuth()

  return (
    // Classname overrides default fixed-to-viewport behaviour
    <Sidebar className="absolute h-full left-0 top-0 inset-y-auto"> 
      <SidebarContent>
        <SidebarMenu>
          {ME_SIDEBAR_LINKS.map((group) => (
            <SidebarGroup key={group.name}>
              <SidebarGroupLabel>{group.name}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.links.map((link) => (
                    <SidebarMenuButton key={link.href + link.title} asChild>
                      <Link href={link.href}>
                        <link.icon />
                        {link.title}
                      </Link>
                    </SidebarMenuButton>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarMenu>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                disabled={auth.state.status !== AuthStatus.Authenticated}
              >
                <Button variant="destructive" onClick={() => auth.logOut()}>
                  {auth.state.status !== AuthStatus.Authenticated ? (
                    <Spinner />
                  ) : (
                    <LogOut />
                  )}
                  Log Out
                </Button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </SidebarContent>
    </Sidebar>
  )
}
