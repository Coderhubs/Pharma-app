"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, MessageSquare, BarChart3 } from "lucide-react";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Icons } from "@/components/icons";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const getPageTitle = () => {
    switch (pathname) {
      case '/dashboard':
        return 'Inventory Dashboard';
      case '/dashboard/chatbot':
        return 'AI Chatbot';
      case '/dashboard/demand-report':
        return 'Demand Report';
      case '/dashboard/vendor-scale':
        return 'Vendor Scale';
      default:
        return 'Dashboard';
    }
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Icons.logo className="size-7 text-primary" />
            <h2 className="text-xl font-bold font-headline text-primary-foreground group-data-[collapsible=icon]:hidden">
              PharmaChain
            </h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="Inventory"
                isActive={pathname === "/dashboard"}
              >
                <Link href="/dashboard">
                  <LayoutDashboard />
                  <span>Inventory</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton
                    asChild
                    tooltip="Vendor Scale"
                    isActive={pathname === "/dashboard/vendor-scale"}
                >
                    <Link href="/dashboard/vendor-scale">
                        <BarChart3 />
                        <span>Vendor Scale</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="Demand Report"
                isActive={pathname === "/dashboard/demand-report"}
              >
                <Link href="/dashboard/demand-report">
                  <MessageSquare />
                  <span>Demand Report</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="Chatbot"
                isActive={pathname === "/dashboard/chatbot"}
              >
                <Link href="/dashboard/chatbot">
                  <MessageSquare />
                  <span>Chatbot</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center">
            <div className="flex items-center gap-2 w-full">
                <Avatar className="size-8">
                    <AvatarImage src="https://picsum.photos/seed/user/40/40" alt="User" />
                    <AvatarFallback>AD</AvatarFallback>
                </Avatar>
                <div className="flex-1 overflow-hidden group-data-[collapsible=icon]:hidden">
                    <p className="font-semibold text-sm truncate">Admin User</p>
                    <p className="text-xs text-sidebar-foreground/70 truncate">admin@pharmachain.com</p>
                </div>
                <Button asChild variant="ghost" size="icon" className="rounded-full group-data-[collapsible=icon]:hidden">
                  <Link href="/">
                    <LogOut className="size-4" />
                  </Link>
                </Button>
            </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-6 sticky top-0 z-10 md:h-16">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold font-headline">
            {getPageTitle()}
          </h1>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
