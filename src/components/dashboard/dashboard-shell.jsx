"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Boxes,
  CreditCard,
  Home,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  ShoppingBasket,
  Sprout,
  UserRound,
  Users,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { PageLoader } from "@/components/shared/page-loader";
import { RoleBadge } from "@/components/shared/role-badge";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useAuth } from "@/components/providers/auth-provider";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const NAV_ITEMS = {
  user: [
    {
      href: "/dashboard/user",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/user/orders",
      label: "My Orders",
      icon: ShoppingBasket,
    },
    { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    {
      href: "/dashboard/operator",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/operator/my-batches",
      label: "My Batches",
      icon: Package,
    },
    {
      href: "/dashboard/operator/add-batch",
      label: "Add Batch",
      icon: PackagePlus,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    {
      href: "/dashboard/admin",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/crops", label: "Crops", icon: Sprout },
    { href: "/dashboard/admin/batches", label: "Batches", icon: Boxes },
    {
      href: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: Receipt,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
};

const isActivePath = (pathname, href, exact) =>
  exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

function SidebarNav({ items, pathname, collapsed, onNavigate }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Dashboard navigation">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = isActivePath(pathname, href, exact);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              collapsed && "justify-center px-0",
              active
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-5 shrink-0" />
            <span className={cn("truncate", collapsed && "sr-only")}>
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <PageLoader />
      </div>
    );
  }

  if (!user) return <>{children}</>;

  const items = NAV_ITEMS[user.role] ?? NAV_ITEMS.user;

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setMobileOpen(false);
    router.replace("/");
    await logout();
    toast.success("You have been logged out.");
    setLoggingOut(false);
  };

  return (
    <div className="min-h-dvh bg-muted/30 lg:flex">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card transition-[width] duration-200 lg:flex",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b px-4",
            collapsed && "justify-center px-2",
          )}
        >
          <Logo className={cn(collapsed && "[&>span]:hidden")} />
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav items={items} pathname={pathname} collapsed={collapsed} />
        </div>

        <div className="border-t p-3">
          <Button
            variant="ghost"
            size="lg"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            className={cn(
              "w-full text-muted-foreground",
              collapsed ? "justify-center px-0" : "justify-start gap-3",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-5" />
            ) : (
              <>
                <PanelLeftClose className="size-5" />
                <span>Collapse sidebar</span>
              </>
            )}
          </Button>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 lg:hidden"
                    aria-label="Open dashboard menu"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[84%] max-w-xs overflow-y-auto"
              >
                <SheetHeader>
                  <SheetTitle>
                    <Logo onClick={() => setMobileOpen(false)} />
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Dashboard navigation
                  </SheetDescription>
                </SheetHeader>

                <div className="space-y-6 px-4 pb-6">
                  <SidebarNav
                    items={items}
                    pathname={pathname}
                    collapsed={false}
                    onNavigate={() => setMobileOpen(false)}
                  />

                  <div className="flex items-center gap-3 border-t pt-6">
                    <Avatar className="size-10 shrink-0 border">
                      <AvatarImage
                        src={user.image || undefined}
                        alt={user.name}
                      />
                      <AvatarFallback className="bg-accent font-semibold">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <RoleBadge role={user.role} className="mt-1" />
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 text-destructive"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    {loggingOut ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <LogOut className="size-4" />
                    )}
                    Logout
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <Link
              href="/"
              className={buttonVariants({
                variant: "ghost",
                size: "lg",
                className: "gap-2 px-3",
              })}
            >
              <Home className="size-4" />
              <span className="hidden sm:inline">Home</span>
              <span className="sr-only sm:hidden">Home</span>
            </Link>
          </div>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <ThemeToggle />

            <div className="flex min-w-0 items-center gap-2.5 border-l pl-2 sm:pl-3">
              <Avatar className="size-9 shrink-0 border">
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className="bg-accent text-sm font-semibold">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-sm font-semibold leading-tight">
                  {user.name}
                </p>
                <RoleBadge
                  role={user.role}
                  className="mt-1 h-4 px-1.5 text-[10px]"
                />
              </div>
            </div>

            <Button
              variant="outline"
              size="lg"
              onClick={handleLogout}
              disabled={loggingOut}
              className="gap-2"
              aria-label="Logout"
            >
              {loggingOut ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4" />
              )}
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
