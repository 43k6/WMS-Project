import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import nprogress from "nprogress";

export const useSmartNavigate = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const smartNavigate = async (url, queryKey, fetchFn) => {
    nprogress.start(); // ابدأ الشريط فور الضغط

    try {
      if (queryKey && fetchFn) {
        // انتظر حتى يتم جلب البيانات وتخزينها في الكاش
        await queryClient.prefetchQuery({
          queryKey: queryKey,
          queryFn: fetchFn,
          staleTime: 60000, // بيانات تعتبر طازجة لمدة دقيقة
        });
      }
      
      // الآن بعد أن أصبحت البيانات جاهزة في الكاش، انتقل!
      navigate(url);
    } catch (error) {
      console.error("خطأ أثناء تحميل الصفحة التالية:", error);
      navigate(url); // انتقل على أي حال في حال حدوث خطأ
    } finally {
      nprogress.done(); // أنهِ الشريط
    }
  };

  return smartNavigate;
};