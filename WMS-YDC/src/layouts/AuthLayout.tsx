import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme, useLanguage } from "@/core/hooks/useTheme";
import { Sun, Moon, Globe, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

// استيراد مكونات التنبيه من MUI
import { Snackbar, Alert, Box } from "@mui/material";

const AuthLayout: React.FC = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { language, toggleLanguage, isRTL } = useLanguage();

  // --- منطق مراقبة الشبكة ---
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
            // الشبكة موجودة لكن لا يوجد وصول فعلي للإنترنت (مثل شبكات المطار)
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
  }, [language]); // أضفنا language هنا لتتغير الرسالة فوراً عند تغيير اللغة

  return (
    <div
      className={`min-h-screen flex flex-col bg-background ${isRTL ? "font-arabic" : "font-sans"}`}
    >
      {/* 1. توست MUI (يظهر في الأعلى عند تغير حالة النت) */}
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

      {/* 2. شريط التحذير الأحمر (يظهر ويبقى طالما النت مقطوع) */}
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
            fontWeight: "bold",
          }}
        >
          <WifiOff size={14} />
          {isRTL ? "لا يوجد اتصال بالإنترنت" : "Offline Mode"}
        </Box>
      )}

      {/* Header */}
      <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container h-full flex items-center justify-between px-4 md:px-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center">
              <img
                src="Logo.png"
                alt="Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-semibold text-lg hidden sm:block">
              {t("common.appName")}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              className="h-9 w-9"
            >
              <Globe className="h-4 w-4" />
              <span className="sr-only">Toggle language</span>
            </Button>

            {/* Theme Toggle */}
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
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="h-12 border-t border-border bg-card/30">
        <div className="container h-full flex items-center justify-center px-4 text-sm text-muted-foreground">
          <span>{t("footer.copyright")}</span>
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;
