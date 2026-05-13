import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

export const useConfirm = () => {
  const { t } = useTranslation();

  const isDarkMode = () => document.documentElement.classList.contains("dark");

  const getThemeConfig = () => ({
    background: isDarkMode() ? "#18181b" : "#ffffff",
    color: isDarkMode() ? "#ffffff" : "#18181b",
    confirmButtonColor: isDarkMode() ? "#ef4444" : "#dc2626", // درجات أحمر متناسبة
    cancelButtonColor: isDarkMode() ? "#3f3f46" : "#71717a", // درجات رمادي متناسبة
  });

  const confirmDelete = async (itemName: string) => {
    const theme = getThemeConfig();

    const result = await Swal.fire({
      title: t("common.areYouSure"),
      text: `${t("common.deleteConfirm")} "${itemName}"`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("common.yesDelete"),
      cancelButtonText: t("common.cancel"),
      ...theme,
      customClass: {
        popup: "rounded-[2rem] border border-white/10 shadow-2xl",
      },
    });

    return result.isConfirmed;
  };

  const showSuccess = (message?: string) => {
    const theme = getThemeConfig();

    Swal.fire({
      title: message || t("common.deleted"),
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
      ...theme,
      customClass: {
        popup: "rounded-[2rem] border border-white/10 shadow-2xl",
      },
    });
  };

  return { confirmDelete, showSuccess };
};
