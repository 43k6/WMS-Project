/**
 * SplashScreen.tsx
 * تأثير تحميل "داخل" الشعار (Fill Effect)
 */
import React from "react";
import { FolderTree } from "lucide-react";

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white dark:bg-slate-950">
      <div className="relative">
        <img
          src="LogoLoading.png"
          alt="Logo"
          className="h-16 w-16 object-contain"
        />

        {/* 2. الشعار الأمامي (الأسود أو الملون) الذي يظهر تأثير التحميل */}
        <div className="absolute inset-0 overflow-hidden animate-loading-fill">
          <img
            src="LogoLoading1.png"
            alt="Logo"
            className="h-16 w-16 object-contain"
          />
        </div>
      </div>

      {/* نص بسيط أسفل الشعار */}
      <p className="mt-6 text-sm font-medium tracking-widest text-slate-500 animate-pulse">
        جاري التحميل...
      </p>

      {/* إضافة الـ CSS Animation يدوياً في ملف التنسيق أو هنا */}
      <style>{`
        @keyframes loading-fill {
          0% { height: 0%; }
          50% { height: 100%; }
          100% { height: 0%; }
        }
        .animate-loading-fill {
          animation: loading-fill 2s ease-in-out infinite;
          bottom: 0;
          top: auto; /* يبدأ الامتلاء من الأسفل */
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
