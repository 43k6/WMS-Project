import { useEffect, useState, Suspense, useTransition } from "react";
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import nprogress from "nprogress";
import "nprogress/nprogress.css";

// استيراد المكونات والـ Layouts
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProtectedRoute, PublicRoute } from "@/components/ProtectedRoute";
import LoadingScreen from "./components/LoadingScreen";
import AuthLayout from "@/layouts/AuthLayout";
import MainLayout from "@/layouts/MainLayout";
import UsersPage from "./pages/Users/UsersPage";
import UnitsListPage from "./pages/Units/UnitListPage";
import WarehousesPage from "./pages/Warehouses/WarehousePage";
import WarehouseStockPage from "./pages/WarehouseStock/WarehouseStockPage";

// الاستيراد الكسول (Lazy Loading)
const LoginPage = React.lazy(() => import("@/pages/auth/LoginPage"));
const ForgotPasswordPage = React.lazy(
  () => import("./pages/auth/ForgotPasswordPage"),
);
const DashboardPage = React.lazy(
  () => import("@/pages/dashboard/DashboardPage"),
);
const ItemsListPage = React.lazy(
  () => import("@/pages/inventory/Items/ItemsListPage"),
);
const ReportsPage = React.lazy(() => import("@/pages/reports/ReportsPage"));
const CategoriesListPage = React.lazy(
  () => import("./pages/inventory/Category/CategoriesListPage"),
);
const NotFound = React.lazy(() => import("./pages/NotFound"));
const PersonsPage = React.lazy(() => import("./pages/People/PersonsPage"));
const queryClient = new QueryClient();

// --- مكون مراقب التنقل (Navigation Observer) ---
// هذا المكون يراقب مسار الصفحة، إذا تغير يبدأ الشريط وينتهي
const NavigationProgress = () => {
  const location = useLocation();

  useEffect(() => {
    nprogress.start();
    // نستخدم setTimeout بسيط لضمان أن الشريط ينتهي بعد رندرة المكونات
    const timer = setTimeout(() => {
      nprogress.done();
    }, 200);

    return () => {
      clearTimeout(timer);
      nprogress.done();
    };
  }, [location.pathname]);

  return null;
};

const App = () => {
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (appLoading) {
    return <LoadingScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          {/* هذا المكون سيقوم بتشغيل شريط التحميل عند كل تغيير في المسار */}
          <NavigationProgress />

          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicRoute />}>
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route
                    path="/forgot-password"
                    element={<ForgotPasswordPage />}
                  />
                </Route>
              </Route>

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/people" element={<PersonsPage />} />
                  <Route path="/users" element={<UsersPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/items" element={<ItemsListPage />} />
                  <Route path="/items/add" element={<ItemsListPage />} />
                  <Route path="/categories" element={<CategoriesListPage />} />
                  <Route path="/units" element={<UnitsListPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/warehouses" element={<WarehousesPage />} />
                  <Route path="/WarehouseStock" element={<WarehouseStockPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
