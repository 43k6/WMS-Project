import { t } from "i18next";
import React from "react";

  const  LogoLoader = () => (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="relative h-12 w-12">
        <img src="LogoLoading.png" alt="Loading Back" className="h-12 w-12 object-contain opacity-20" />
        <div className="absolute inset-0 overflow-hidden animate-loading-fill-inline border-b-0">
          <img src="LogoLoading1.png" alt="Loading Front" className="h-12 w-12 object-contain" />
        </div>
      </div>
      <p className="text-xs font-medium tracking-widest text-muted-foreground animate-pulse">
        {t("common.loading")}
      </p>
      <style>{`
        @keyframes loading-fill-inline { 0% { height: 0%; } 50% { height: 100%; } 100% { height: 0%; } }
        .animate-loading-fill-inline { animation: loading-fill-inline 2s ease-in-out infinite; bottom: 0; top: auto; }
      `}</style>
    </div>
  );export default LogoLoader;