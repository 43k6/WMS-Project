import React, { useState, useEffect } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme, useLanguage } from "@/core/hooks/useTheme";
import { useThemeStore } from "@/core/stores/themeStore";
import { useAuthStore } from "@/core/stores/authStore";
import {
  Sun,
  Moon,
  Globe,
  Bell,
  Search,
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
  Package,
  ListOrdered,
  PlusCircle,
  FileText,
  LogOut,
  User,
  Menu,
  Settings,
  ChevronDown,
  WifiOff,
  FolderTree,
  Users,
  Warehouse,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { Snackbar, Alert, Box } from "@mui/material";

const MainLayout: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const { language, toggleLanguage, isRTL } = useLanguage();
  const { sidebarCollapsed, toggleSidebar } = useThemeStore();
  const { user, logout } = useAuthStore();
  const [itemsOpen, setItemsOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- حالات الشبكة (Network States) ---
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [openToast, setOpenToast] = useState(false);
  const [toastConfig, setToastConfig] = useState<{
    msg: string;
    severity: "success" | "error" | "warning";
  }>({
    msg: "",
    severity: "success",
  });

  const handleCloseToast = () => setOpenToast(false);

  // useEffect(() => {
  //   const handleOnline = () => {
  //     setIsOnline(true);
  //     setToastConfig({ msg: "عادت الشبكة للعمل", severity: "success" });
  //     setOpenToast(true);
  //   };

  //   const handleOffline = () => {
  //     setIsOnline(false);
  //     setToastConfig({ msg: "انقطع الاتصال بالإنترنت!", severity: "error" });
  //     setOpenToast(true);
  //   };

  //   window.addEventListener('online', handleOnline);
  //   window.addEventListener('offline', handleOffline);

  //   return () => {
  //     window.removeEventListener('online', handleOnline);
  //     window.removeEventListener('offline', handleOffline);
  //   };
  // }, []);

  useEffect(() => {
    const handleStatusChange = () => {
      if (navigator.onLine) {
        // محاولة سريعة للتحقق من أن السيرفر يستجيب فعلياً وليس فقط الشبكة
        fetch("https://www.google.com/favicon.ico", { mode: "no-cors" })
          .then(() => {
            setIsOnline(true);
            setToastConfig({
              msg: language === "ar" ? "عادت الشبكة للعمل" : "Back Online",
              severity: "success",
            });
            setOpenToast(true);
          })
          .catch(() => {
            // الشبكة موجودة لكن لا يوجد وصول فعلي للإنترنت
            setIsOnline(false);
            setToastConfig({
              msg:
                language === "ar"
                  ? "اتصال محدود أو ضعيف"
                  : "Limited Connection",
              severity: "warning",
            });
            setOpenToast(true);
          });
      } else {
        setIsOnline(false);
        setToastConfig({
          msg:
            language === "ar"
              ? "انقطع الاتصال بالإنترنت!"
              : "Internet Disconnected!",
          severity: "error",
        });
        setOpenToast(true);
      }
    };

    window.addEventListener("online", handleStatusChange);
    window.addEventListener("offline", handleStatusChange);

    return () => {
      window.removeEventListener("online", handleStatusChange);
      window.removeEventListener("offline", handleStatusChange);
    };
  }, [language]);
// استيراد الأيقونات المطلوبة من lucide-react
// import { Scale, Warehouse } from "lucide-react";

const navItems = [
    {
      id: "dashboard",
      label: t("nav.dashboard"),
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "items",
      label: t("nav.items"),
      icon: Package,
      children: [
        {
          id: "items-list",
          label: t("nav.itemsList"),
          path: "/items",
          icon: ListOrdered,
        },
        // إضافة الوحدات هنا كجزء من قائمة الأصناف (خيار 1)
        {
          id: "units",
          label: t("nav.units"),
          path: "/units",
          icon: Scale, 
        },
      ],
    },
    {
      id: "categories",
      label: t("nav.categories"),
      path: "/categories",
      icon: FolderTree,
    },
    // إضافة المخازن كعنصر مستقل
    {
      id: "warehouses",
      label: t("nav.warehouses"),
      path: "/warehouses",
      icon: Warehouse,
    },
    {
      id: "warehouse-stock",
      label: t("nav.warehouseStock"),
      path: "/WarehouseStock",
      icon: Warehouse,
    },
    {
      id: "people",
      label: t("nav.persons"),
      path: "/people",
      icon: Users,
    },
    {
      id: "Users",
      label: t("nav.users"),
      path: "/users",
      icon: Users,
    },
    {
      id: "reports",
      label: t("nav.reports"),
      path: "/reports",
      icon: FileText,
    },
  ];
  const getBreadcrumbs = () => {
    const paths = location.pathname.split("/").filter(Boolean);
    const breadcrumbs = [{ label: t("nav.dashboard"), path: "/dashboard" }];

    paths.forEach((path, index) => {
      const fullPath = "/" + paths.slice(0, index + 1).join("/");
      let label = path.charAt(0).toUpperCase() + path.slice(1);

      if (path === "items") label = t("nav.items");
      else if (path === "add") label = t("nav.addItem");
      else if (path === "reports") label = t("nav.reports");
      else if (path === "dashboard") return;

      breadcrumbs.push({ label, path: fullPath });
    });

    return breadcrumbs;
  };

  const isActivePath = (path: string) => location.pathname === path;
  const isActiveParent = (children: { path: string }[]) =>
    children?.some((child) => location.pathname.startsWith(child.path));

  const NavLink = ({
    item,
    collapsed = false,
  }: {
    item: {
      id: string;
      label: string;
      path?: string;
      icon: React.ComponentType<{ className?: string }>;
    };
    collapsed?: boolean;
  }) => {
    const Icon = item.icon;
    const isActive = item.path ? isActivePath(item.path) : false;

    return (
      <Link
        to={item.path || "#"}
        className={cn(
          "nav-link",
          isActive && "nav-link-active",
          collapsed && "justify-center px-2",
        )}
        onClick={() => setMobileMenuOpen(false)}
      >
        <Icon className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
        {!collapsed && <span>{item.label}</span>}
      </Link>
    );
  };

  const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
    <div className="flex flex-col h-full">
      <div
        className={cn(
          "h-16 flex items-center border-b border-sidebar-border px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0">
          <img src="Logo.png" alt="Logo" />
        </div>
        {!collapsed && (
          <span className="font-semibold text-lg ms-3">
            {t("common.appName")}
          </span>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) =>
          item.children ? (
            <Collapsible
              key={item.id}
              open={itemsOpen && !collapsed}
              onOpenChange={setItemsOpen}
            >
              <CollapsibleTrigger asChild>
                <button
                  className={cn(
                    "nav-link w-full",
                    isActiveParent(item.children) && "text-primary",
                    collapsed && "justify-center px-2",
                  )}
                >
                  <item.icon
                    className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-start">{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform",
                          itemsOpen && "rotate-180",
                        )}
                      />
                    </>
                  )}
                </button>
              </CollapsibleTrigger>
              {!collapsed && (
                <CollapsibleContent className="ps-4 mt-1 space-y-1">
                  {item.children.map((child) => (
                    <NavLink key={child.id} item={child} />
                  ))}
                </CollapsibleContent>
              )}
            </Collapsible>
          ) : (
            <NavLink key={item.id} item={item} collapsed={collapsed} />
          ),
        )}
      </nav>

      <div className="hidden md:block p-3 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className={cn("w-full", collapsed && "px-2")}
        >
          {isRTL ? (
            sidebarCollapsed ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )
          ) : sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
          {!collapsed && <span className="ms-2">{t("common.close")}</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-background",
        isRTL ? "font-arabic" : "font-sans",
      )}
    >
      {/* MUI Snackbar for Toast notifications */}
      <Snackbar
        open={openToast}
        autoHideDuration={5000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toastConfig.severity}
          variant="filled"
          sx={{ width: "100%", fontFamily: "inherit" }}
        >
          {toastConfig.msg}
        </Alert>
      </Snackbar>

      {/* Persistent Offline Bar */}
      {!isOnline && (
        <Box
          sx={{
            bgcolor: "#ef4444",
            color: "white",
            py: 0.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
            fontSize: "12px",
            zIndex: 9999,
          }}
        >
          <WifiOff size={14} />
          {isRTL
            ? "أنت تعمل الآن بدون اتصال بالإنترنت"
            : "You are currently offline"}
        </Box>
      )}

      {/* Top Navbar */}
      <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50 shadow-navbar">
        <div className="h-full flex items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden shrink-0"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <nav className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground min-w-0">
              {getBreadcrumbs().map((crumb, index, arr) => (
                <React.Fragment key={crumb.path}>
                  {index > 0 && (
                    <ChevronRight className="h-4 w-4 shrink-0 rtl-flip" />
                  )}
                  {index === arr.length - 1 ? (
                    <span className="text-foreground font-medium truncate">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      to={crumb.path}
                      className="hover:text-foreground transition-colors truncate"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                className="ps-10 bg-muted/50 border-transparent focus:border-border"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              className="h-9 w-9"
            >
              <Globe className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="h-9 w-9"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            <Button variant="ghost" size="icon" className="h-9 w-9 relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 end-1.5 w-2 h-2 bg-destructive rounded-full" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 gap-2 px-2">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <span className="hidden sm:block text-sm font-medium">
                    {user?.firstName || "User"}
                  </span>
                  <ChevronDown className="h-4 w-4 hidden sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align={isRTL ? "start" : "end"}
                className="w-48"
              >
                <DropdownMenuItem>
                  <User className="h-4 w-4 me-2" />
                  {t("nav.profile")}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 me-2" />
                  {t("nav.settings")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="h-4 w-4 me-2" />
                  {t("nav.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        <aside
          className={cn(
            "hidden md:block border-e border-sidebar-border bg-sidebar shrink-0 transition-all duration-300",
            sidebarCollapsed ? "w-[72px]" : "w-[280px]",
          )}
          style={{ boxShadow: "var(--shadow-sidebar)" }}
        >
          <SidebarContent collapsed={sidebarCollapsed} />
        </aside>

        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="fixed inset-y-0 start-0 w-[280px] bg-sidebar z-50 md:hidden animate-slide-in-left shadow-lg">
              <SidebarContent />
            </aside>
          </>
        )}

        <main className="flex-1 min-w-0 overflow-auto">
          <div className="p-4 md:p-6">
            <Outlet />
          </div>
        </main>
      </div>

      <footer className="h-12 border-t border-border bg-card/50 shrink-0">
        <div className="h-full flex items-center justify-between px-4 text-xs text-muted-foreground">
          <span>{t("footer.copyright")}</span>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">v{t("common.version")}</span>
            <div className="flex items-center gap-1.5">
              {/* Linked Server Status Lamp to Network State */}
              <span
                className={cn(
                  "w-2 h-2 rounded-full animate-pulse",
                  isOnline ? "bg-success" : "bg-destructive",
                )}
              />
              <span>
                {t("footer.serverStatus")}:{" "}
                {isOnline ? t("footer.online") : t("footer.offline")}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
