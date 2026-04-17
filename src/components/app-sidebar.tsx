"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import {
  ClipboardListIcon,
  DatabaseIcon,
  Loader2Icon,
  RefreshCwIcon,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Ops Review", icon: ClipboardListIcon },
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AppSidebarProps {
  onRefresh?: () => void;
  onSeed?: () => void;
  seeding?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AppSidebar({ onRefresh, onSeed, seeding }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border py-0">
        <div className="flex h-16 items-stretch gap-3 px-4">
          <AppLogo src="/logo.svg" className="h-full" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex flex-col gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={onRefresh}
          >
            <RefreshCwIcon className="size-4" />
            Refresh Data
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={onSeed}
            disabled={seeding}
          >
            {seeding ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <DatabaseIcon className="size-4" />
            )}
            Seed Demo Data
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
