import React from "react";
import { FolderTree } from "lucide-react"; // يمكنك استبداله بشعارك الفعلي

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background">
      {/* شعار الموقع مع أنيميشن */}
      <div className="relative flex items-center justify-center animate-pulse">
        <div className="absolute h-24 w-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <img
          src="Logo.png"
          alt="Logo"
          className="h-16 w-16 object-contain"
        />
      </div>

      {/* اسم الموقع أو نص تحميل */}
      <h2 className="mt-6 text-xl font-bold tracking-widest text-primary animate-bounce">
        LOADING...
      </h2>
    </div>
  );
};

export default SplashScreen;
