import AdminInset from "@/components/admin/sidebar/AdminInset";
import AdminSidebar from "@/components/admin/sidebar/AdminSiderbar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout({ children }: React.PropsWithChildren) {
    return (
        <SidebarProvider>
            <AdminSidebar />
            <AdminInset children={children} />
        </SidebarProvider>
    );
}