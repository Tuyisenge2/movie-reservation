import { AdminProtected } from "@/components/protected";
import { AppHeader } from "@/components/app-header";
import { AdminSidebar } from "@/components/admin-sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      <AdminProtected>
        <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
          <AdminSidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </AdminProtected>
    </>
  );
}
