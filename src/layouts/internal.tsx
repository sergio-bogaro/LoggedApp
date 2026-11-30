import { Suspense } from "react";
import { Outlet } from "react-router";

import { PageFallback } from "@/components/tw/generic/PageFallback";
import { Header } from "@/components/tw/header";
import { ImportNotifications } from "@/components/tw/import/ImportNotifications";
import { AppSidebar } from "@/components/tw/sidebar/AppSidebar";
import { SyncRunProvider } from "@/components/tw/sync/SyncRunProvider";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

function InternalLayout() {
  return (
    <SyncRunProvider>
      <SidebarProvider>
        <ImportNotifications />
        <AppSidebar />
        <SidebarInset>
          <header className="sticky top-0 z-10 shrink-0 border-b bg-background">
            <div className="flex h-14 w-full items-center px-4">
              <div className="flex w-full min-w-0 items-center gap-2">
                <SidebarTrigger />
                <Separator orientation="vertical" className="h-4" />
                <Header />
              </div>
            </div>
          </header>

          <div className="flex min-w-0 flex-1 flex-col gap-4 p-4">
            <div data-slot="app-content" className="w-full flex-1">
              <Suspense fallback={<PageFallback />}>
                <Outlet />
              </Suspense>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </SyncRunProvider>
  );
}

export default InternalLayout;
