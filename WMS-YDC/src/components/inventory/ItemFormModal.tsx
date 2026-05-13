import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import { Package, Save, Barcode, Settings2, Loader2 } from "lucide-react";

// UI Components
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
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

// Stores & Types
import { useItemStore } from "@/core/stores/useItemStore";
import { useUnitStore } from "@/core/stores/useUnitStore";
import { useCategoryStore } from "@/core/stores/useCategoryStore";
import { Item } from "@/core/types/item";
import { t } from "i18next";

// 1. تعريف قواعد التحقق
const getItemSchema =  z.object({
  itemName: z.string().min(3, t("validation.itemNameMin")),
  barcode: z
    .string()
    .min(1, t("validation.barcodeRequired"))
    .regex(/^\d+$/, t("validation.barcodeNumbersOnly")),
  unitID: z.coerce.number().min(1, t("validation.selectUnit")),
  categoryID: z.coerce.number().min(1, t("validation.selectCategory")),
  reorderPoint: z.coerce.number().min(0, t("validation.reorderMin")),
  averageCost: z.coerce.number().min(0, t("validation.costMin")),
  isExpiryRelated: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

type ItemFormValues = z.infer<typeof getItemSchema>;

interface ItemFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item | null;
}

const ItemFormModal: React.FC<ItemFormModalProps> = ({
  open,
  onOpenChange,
  item,
}) => {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const { addItem, updateItem, isLoading: isItemLoading } = useItemStore();

  // استدعاء المتاجر مع دوال الجلب (تأكد من تسمية الدوال fetch في الـ Store لديك)
  const { units, fetchUnits } = useUnitStore();
  const { categories, fetchCategories } = useCategoryStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ItemFormValues>({
    resolver: zodResolver(getItemSchema),
    defaultValues: {
      itemName: "",
      barcode: "",
      unitID: 0,
      categoryID: 0,
      reorderPoint: 0,
      averageCost: 0,
      isExpiryRelated: false,
      isActive: true,
    },
  });

  // الفتح والجلب: التأكد من تحديث البيانات عند فتح المودال
  useEffect(() => {
    if (open) {
      // 1. جلب البيانات الخارجية (الأقسام والوحدات)
      fetchCategories();
      fetchUnits();

      // 2. تعبئة الحقول إذا كان تعديل أو تفريغها إذا كان إضافة
      if (item) {
        reset({
          itemName: item.itemName,
          barcode: item.barcode,
          unitID: item.unitID,
          categoryID: item.categoryID,
          reorderPoint: item.reorderPoint,
          averageCost: item.averageCost,
          isExpiryRelated: item.isExpiryRelated,
          isActive: item.isActive,
        });
      } else {
        reset({
          itemName: "",
          barcode: "",
          unitID: 0,
          categoryID: 0,
          reorderPoint: 0,
          averageCost: 0,
          isExpiryRelated: false,
          isActive: true,
        });
      }
    }
  }, [open, item, reset, fetchCategories, fetchUnits]);

  const onSubmit = async (data: ItemFormValues) => {
    const result = item?.itemID
      ? await updateItem(item.itemID, data)
      : await addItem(data);

    if (result.success) {
      toast.success(t(result.message));
      onOpenChange(false);
    } else {
      toast.error(t(result.message));
    }
  };
const handleBarcodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value.replace(/\D/g, ""); // حذف أي شيء ليس رقماً
  setValue("barcode", value);
};
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[600px] p-0 overflow-hidden"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <DialogHeader className="p-6 bg-muted/30 border-b">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Package className="h-5 w-5 text-primary" />
            </div>
            {item ? t("items.editItem") : t("items.addNewItem")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* اسم المنتج */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="itemName">{t("items.itemName")} *</Label>
              <Input
                id="itemName"
                {...register("itemName")}
                className={errors.itemName ? "border-destructive" : ""}
              />
              {errors.itemName && (
                <p className="text-destructive text-xs">
                  {errors.itemName.message}
                </p>
              )}
            </div>

            {/* الباركود */}
            <div className="space-y-2">
              <Label htmlFor="barcode" className="flex items-center gap-1">
                <Barcode className="h-3 w-3" /> {t("items.barcode")}
              </Label>
              <Input
                id="barcode"
                {...register("barcode")}
                className="font-mono"
                onChange={handleBarcodeChange}
              />
              {errors.barcode && (
                <p className="text-destructive text-xs">
                  {errors.barcode.message}
                </p>
              )}
            </div>

            {/* التكلفة المتوسطة */}
            <div className="space-y-2">
              <Label htmlFor="averageCost">{t("items.averageCost")}</Label>
              <Input
                id="averageCost"
                type="number"
                step="0.01"
                {...register("averageCost")}
              />
            </div>

            {/* القسم */}
            <div className="space-y-2">
              <Label className={errors.categoryID ? "text-destructive" : ""}>
                {t("items.category")}
              </Label>
              <select
                {...register("categoryID")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none disabled:opacity-50"
              >
                <option value={0}>{t("common.selectCategory")}</option>
                {categories.map((cat) => (
                  <option key={cat.categoryID} value={cat.categoryID}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
              {errors.categoryID && (
                <p className="text-destructive text-xs">
                  {errors.categoryID.message}
                </p>
              )}
            </div>

            {/* الوحدة */}
            <div className="space-y-2">
              <Label className={errors.unitID ? "text-destructive" : ""}>
                {t("items.unit")}
              </Label>
              <select
                {...register("unitID")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
              >
                <option value={0}>{t("common.selectUnit")}</option>
                {units.map((u) => (
                  <option key={u.unitID} value={u.unitID}>
                    {u.unitName}
                  </option>
                ))}
              </select>
              {errors.unitID && (
                <p className="text-destructive text-xs">
                  {errors.unitID.message}
                </p>
              )}
            </div>

            {/* نقطة إعادة الطلب */}
            <div className="space-y-2">
              <Label htmlFor="reorderPoint">{t("items.reorderPoint")}</Label>
              <Input
                id="reorderPoint"
                type="number"
                {...register("reorderPoint")}
                className="text-orange-600 font-bold"
              />
            </div>
          </div>

          <Separator />

          {/* الإعدادات الإضافية */}
          <div className="bg-muted/20 p-4 rounded-xl space-y-4">
            <h4 className="text-xs font-bold text-muted-foreground flex items-center gap-2 uppercase tracking-wider">
              <Settings2 className="h-3 w-3" /> {t("items.itemSettings")}
            </h4>

            <div dir="ltr" className="flex items-center justify-between">
              <Label className="text-sm cursor-pointer" htmlFor="isActive">
                {t("items.isActive")}
              </Label>
              <Switch
                id="isActive"
                checked={watch("isActive")}
                onCheckedChange={(val) => setValue("isActive", val)}
              />
            </div>

            <div dir="ltr" className="flex items-center justify-between">
              <Label className="text-sm cursor-pointer" htmlFor="isExpiry">
                {t("items.isExpiryRelated")}
              </Label>
              <Switch
                id="isExpiry"
                checked={watch("isExpiryRelated")}
                onCheckedChange={(val) => setValue("isExpiryRelated", val)}
              />
            </div>
          </div>

          <DialogFooter className="bg-muted/30 -mx-6 -mb-6 p-4 border-t gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isItemLoading}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isItemLoading}
              className="min-w-[120px]"
            >
              {isItemLoading ? (
                <Loader2 className="h-4 w-4 animate-spin me-2" />
              ) : (
                <Save className="h-4 w-4 me-2" />
              )}
              {item ? t("common.edit") : t("common.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ItemFormModal;
