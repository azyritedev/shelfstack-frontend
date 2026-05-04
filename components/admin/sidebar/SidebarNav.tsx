import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton } from "@/components/ui/sidebar";
import { BookMarked, BookSearch, BookUp2, Home, LucideIcon, UserRoundX, UsersRound } from "lucide-react";
import Link from "next/link";

interface NavLink {
    title: string,
    href: string,
    icon: LucideIcon
}

interface NavLinkWithCategory extends NavLink {
    category: string
}

function withCategory(links: NavLink[], category: string) {
    return links.map(link => ({ ...link, category }))
}

const LIBRARY_MANAGEMENT_LINKS: NavLink[] = [
    {
        title: "Home",
        href: "/admin",
        icon: Home
    },
    {
        title: "Catalogue",
        href: "/admin/catalogue",
        icon: BookSearch
    },
    {
        title: "Loans",
        href: "/admin/loans",
        icon: BookUp2
    },
    {
        title: "Reserves",
        href: "/admin/reserves",
        icon: BookMarked
    }
]

const MEMBER_MANGEMENT_LINKS: NavLink[] = [
    {
        title: "Directory",
        href: "/members",
        icon: UsersRound
    },
        {
        title: "Suspensions",
        href: "/suspensions",
        icon: UserRoundX
    }
]

export const SIDEBAR_LINKS: NavLinkWithCategory[] = [
    ...withCategory(LIBRARY_MANAGEMENT_LINKS, "Library Management"),
    ...withCategory(MEMBER_MANGEMENT_LINKS, "Member Management")
]

function mapLinks(links: NavLink[]) {
    return links.map((link) =>
        <SidebarMenu key={link.href + link.title}>
            <SidebarMenuButton asChild>
                <Link href={link.href}>
                    <link.icon />
                    {link.title}
                </Link>
            </SidebarMenuButton>
        </SidebarMenu>
    )
}

export default function SidebarNav() {
    return (
        <SidebarGroup>
            <SidebarGroupLabel>Library Management</SidebarGroupLabel>
            {mapLinks(LIBRARY_MANAGEMENT_LINKS)}
            <SidebarGroupLabel>Member Management</SidebarGroupLabel>
            {mapLinks(MEMBER_MANGEMENT_LINKS)}

        </SidebarGroup>
    )
}