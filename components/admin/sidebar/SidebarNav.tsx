import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import {
  BookCopy,
  BookMarked,
  BookUp2,
  BookUser,
  Home,
  LibraryBig,
  LucideIcon,
  UserRoundX,
  UsersRound,
} from "lucide-react"
import Link from "next/link"

interface NavLink {
  title: string
  href: string
  icon: LucideIcon
}

interface NavLinkWithCategory extends NavLink {
  category: string
}

function withCategory(links: NavLink[], category: string) {
  return links.map((link) => ({ ...link, category }))
}

const LIBRARY_MANAGEMENT_LINKS: NavLink[] = [
  {
    title: "Home",
    href: "/admin",
    icon: Home,
  },
  {
    title: "Loans",
    href: "/admin/loans",
    icon: BookUp2,
  },
  {
    title: "Reserves",
    href: "/admin/reserves",
    icon: BookMarked,
  },
]

const CATALOGUE_MANAGEMENT_LINKS: NavLink[] = [
  {
    title: "Catalogue",
    href: "/admin/catalogue",
    icon: BookCopy,
  },
  {
    title: "Collections",
    href: "/admin/collections",
    icon: LibraryBig,
  },
  {
    title: "Authors",
    href: "/admin/authors",
    icon: BookUser
  }
]

const MEMBER_MANAGEMENT_LINKS: NavLink[] = [
  {
    title: "Directory",
    href: "/admin/members",
    icon: UsersRound,
  },
  {
    title: "Suspensions",
    href: "/admin/suspensions",
    icon: UserRoundX,
  },
]

export const SIDEBAR_LINKS: NavLinkWithCategory[] = [
  ...withCategory(LIBRARY_MANAGEMENT_LINKS, "Library Management"),
  ...withCategory(CATALOGUE_MANAGEMENT_LINKS, "Catalogue Management"),
  ...withCategory(MEMBER_MANAGEMENT_LINKS, "Member Management"),
]

function mapLinks(links: NavLink[]) {
  return links.map((link) => (
    <SidebarMenu key={link.href + link.title}>
      <SidebarMenuButton asChild>
        <Link href={link.href}>
          <link.icon />
          {link.title}
        </Link>
      </SidebarMenuButton>
    </SidebarMenu>
  ))
}

export default function SidebarNav() {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Library Management</SidebarGroupLabel>
      {mapLinks(LIBRARY_MANAGEMENT_LINKS)}
      <SidebarGroupLabel>Catalogue Management</SidebarGroupLabel>
      {mapLinks(CATALOGUE_MANAGEMENT_LINKS)}
      <SidebarGroupLabel>Member Management</SidebarGroupLabel>
      {mapLinks(MEMBER_MANAGEMENT_LINKS)}
    </SidebarGroup>
  )
}
