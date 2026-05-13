import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import { Scale, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Unit } from "@/core/types/unit";
import { useUnitStore } from "@/core/stores/useUnitStore";
import { TFunction } from "i18next";

// 1. تحويل الـ Schema إلى دالة تستقبل t لضمان الترجمة الصحيحة
const getUnitSchema = (t: TFunction) => z.object({
  unitName: z
    .string()
    .min(1, t("validation.required"))
    .regex(/^[a-zA-Z\u0600-\u06FF\s]+$/, t("validation.lettersOnly")),
  unitSymbol: z
    .string()
    .min(1, t("validation.required"))
    .max(5, t("validation.max5Chars")),
});

// استخراج النوع من نتيجة الدالة
type UnitFormValues = z.infer<ReturnType<typeof getUnitSchema>>;

interface UnitFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unit?: Unit | null;
}

const UnitFormModal: React.FC<UnitFormModalProps> = ({ open, onOpenChange, unit }) => {
  const { t, i18n } = useTranslation();
  const { addUnit, updateUnit, isLoading } = useUnitStore();

  // 2. إعداد React Hook Form مع تمرير t للـ Schema
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UnitFormValues>({
    resolver: zodResolver(getUnitSchema(t)),
    defaultValues: {
      unitName: "",
      unitSymbol: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (unit) {
        reset({
          unitName: unit.unitName,
          unitSymbol: unit.unitSymbol,
        });
      } else {
        reset({ unitName: "", unitSymbol: "" });
      }
    }
  }, [unit, open, reset]);

  const onSubmit = async (data: UnitFormValues) => {
    const result = unit?.unitID
      ? await updateUnit(unit.unitID, data)
      : await addUnit(data);

    if (result.success) {
      toast.success(result.message || t("common.success"));
      onOpenChange(false);
    } else {
      toast.error(result.message || t("common.error"));
    }
  };
// دالة لتنظيف مدخلات الاسم (تسمح فقط بالأحرف والمسافات)
const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  // استبدال أي شيء ليس حرفاً (عربي/إنجليزي) أو مسافة بـ "فراغ"
  const cleanValue = value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, "");
  e.target.value = cleanValue;
  return cleanValue;
};

// دالة لتحديد طول الرمز (أقصى حد 5 أحرف)
const handleSymbolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  if (value.length > 5) {
    const cleanValue = value.slice(0, 5);
    e.target.value = cleanValue;
    return cleanValue;
  }
  return value;
};
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-[425px] !bg-background dark:!bg-zinc-950 border-border"
        dir={i18n.language === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            {unit ? t("units.editTitle") : t("units.addTitle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="unitName" className={errors.unitName ? "text-destructive" : ""}>
              {t("units.unitName")}
            </Label>
            <Input
              id="unitName"
              {...register("unitName")}
              className={errors.unitName ? "border-destructive focus-visible:ring-destructive" : ""}
              onChange={handleNameChange}
            />
            {errors.unitName && (
              <p className="text-xs text-destructive font-medium">{errors.unitName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="unitSymbol" className={errors.unitSymbol ? "text-destructive" : ""}>
              {t("units.unitSymbol")}
            </Label>
            <Input
              id="unitSymbol"
              {...register("unitSymbol")}
              placeholder="مثلاً: kg"
              className={errors.unitSymbol ? "border-destructive focus-visible:ring-destructive" : ""}
              onChange={handleSymbolChange}
            />
            {errors.unitSymbol && (
              <p className="text-xs text-destructive font-medium">{errors.unitSymbol.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading} className="gap-2 min-w-[100px]">
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {unit ? t("common.edit") : t("common.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UnitFormModal;