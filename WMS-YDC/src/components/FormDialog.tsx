import React, { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  children: ReactNode;
  submitText: string;
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  onSubmit,
  isSubmitting,
  children,
  submitText,
}: FormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* هنا نستخدم المتغيرات المحددة في النظام: 
          - border-border: يستخدم لون الحدود المعرف في التيلويند
          - bg-background: يستخدم لون الخلفية المعرف في التيلويند
      */}
      <DialogContent className="sm:max-w-[620px] p-0 overflow-hidden rounded-[2rem] border-border bg-background shadow-2xl transition-all backdrop-blur-3xl">
        {/* Header - مرتبط بلون الـ border والـ muted */}
        <div className="px-8 pt-8 pb-5 flex justify-between items-center border-b border-border bg-muted/20">
          <DialogTitle className="text-2xl font-black tracking-tight text-foreground">
            {title}
          </DialogTitle>
        </div>

        <form onSubmit={onSubmit} className="p-8">
          <div className="space-y-6 max-h-[70vh] overflow-y-auto px-1">
            {children}
          </div>

          <DialogFooter className="mt-10 gap-3 flex-row items-center justify-stretch">
            {/* زر الإلغاء - مرتبط بلون الـ ghost والـ muted-foreground */}
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-12 rounded-xl border-border text-muted-foreground font-bold hover:bg-muted transition-all"
            >
              {t("common.cancel")}
            </Button>

            {/* زر الحفظ - مرتبط بلون الـ primary و primary-foreground المحددة في الهوية */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] h-12 font-black rounded-xl bg-primary text-primary-foreground hover:opacity-90 shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-primary-foreground" />
                  <span>{t("common.processing")}...</span>
                </div>
              ) : (
                submitText
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
