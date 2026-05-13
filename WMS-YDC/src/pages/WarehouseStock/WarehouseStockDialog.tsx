import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import { TFunction } from "i18next";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWarehouseStockStore } from "@/core/stores/useWarehouseStockStore";
import { useItemStore } from "@/core/stores/useItemStore";
import { useWarehouseStore } from "@/core/stores/warehouseStore";
import { toast } from "sonner";
import {
  Loader2,
  Calendar as CalendarIcon,
  Package,
  Warehouse as WarehouseIcon,
  DollarSign,
  Hash,
} from "lucide-react";
import { WarehouseStock } from "@/core/types/warehouseStock";

// 1. تعريف الـ Schema مع Strict Validation ودعم الترجمة
const getStockSchema = (t: TFunction) =>
  z
    .object({
      warehouseID: z.string().min(1, t("validation.required")),
      itemID: z.string().min(1, t("validation.required")),
      quantity: z.coerce.number().min(1, t("validation.minQuantity")),
      batchNumber: z.string().min(2, t("validation.required")),
      actualCost: z.coerce.number().min(0.01, t("validation.minCost")),
      productionDate: z.string().min(1, t("validation.required")),
      expiryDate: z.string().min(1, t("validation.required")),
    })
    .refine(
      (data) => new Date(data.expiryDate) > new Date(data.productionDate),
      {
        message: "تاريخ الانتهاء يجب أن يكون بعد تاريخ الإنتاج",
        path: ["expiryDate"],
      },
    );

type StockFormData = z.infer<ReturnType<typeof getStockSchema>>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stockToEdit: WarehouseStock | null;
}

export function WarehouseStockDialog({
  open,
  onOpenChange,
  stockToEdit,
}: Props) {
  const { t } = useTranslation();
  const { addStock, updateStock } = useWarehouseStockStore();
  const { warehouses, fetchWarehouses } = useWarehouseStore();
  const { items, fetchItems } = useItemStore();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<StockFormData>({
    resolver: zodResolver(getStockSchema(t)),
    defaultValues: {
      warehouseID: "",
      itemID: "",
      quantity: 0,
      batchNumber: "",
      actualCost: 0,
      productionDate: "",
      expiryDate: "",
    },
  });

  useEffect(() => {
    if (open) {
      fetchWarehouses();
      fetchItems();
    }
  }, [open, fetchWarehouses, fetchItems]);

  useEffect(() => {
    if (open) {
      if (stockToEdit) {
        const formatDate = (date: string | Date) =>
          new Date(date).toISOString().split("T")[0];
        reset({
          warehouseID: stockToEdit.warehouseID.toString(),
          itemID: stockToEdit.itemID.toString(),
          quantity: stockToEdit.quantity,
          batchNumber: stockToEdit.batchNumber,
          actualCost: stockToEdit.actualCost,
          productionDate: formatDate(stockToEdit.productionDate),
          expiryDate: formatDate(stockToEdit.expiryDate),
        });
      } else {
        reset({
          warehouseID: "",
          itemID: "",
          quantity: 0,
          batchNumber: "",
          actualCost: 0,
          productionDate: "",
          expiryDate: "",
        });
      }
    }
  }, [stockToEdit, open, reset]);

  const onSubmit = async (data: StockFormData) => {
    try {
      const payload = {
        ...data,
        warehouseID: Number(data.warehouseID),
        itemID: Number(data.itemID),
        productionDate: new Date(data.productionDate).toISOString(),
        expiryDate: new Date(data.expiryDate).toISOString(),
        createdBy: 1, // استبدله بـ ID المستخدم الحالي من authStore
      };

      const res = stockToEdit
        ? await updateStock(stockToEdit.warehouseStockID, payload)
        : await addStock(payload);

      if (res.success) {
        toast.success(
          stockToEdit ? t("stock.updateSuccess") : t("stock.saveSuccess"),
        );
        await fetchStock(); // تحديث القائمة الرئيسية
        onOpenChange(false); // إغلاق المودال فوراً عند النجاح
      } else {
        toast.error(res.message || t("common.error"));
      }
    } catch (error) {
      toast.error(t("errors.connectionError"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] bg-card text-card-foreground border-border shadow-2xl rounded-[1.5rem] overflow-hidden">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Package className="h-6 w-6" />
            </div>
            {stockToEdit ? t("stock.editTitle") : t("stock.addTitle")}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 py-6"
        >
          {/* Warehouse */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase flex items-center gap-2">
              <WarehouseIcon className="h-3.5 w-3.5" /> {t("stock.warehouse")}
            </Label>
            <Controller
              name="warehouseID"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="bg-background border-border h-12 rounded-xl">
                    <SelectValue placeholder={t("stock.selectWarehouse")} />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.map((w) => (
                      <SelectItem
                        key={w.warehouseID}
                        value={w.warehouseID.toString()}
                      >
                        {w.warehouseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.warehouseID && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.warehouseID.message}
              </p>
            )}
          </div>

          {/* Item */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase flex items-center gap-2">
              <Package className="h-3.5 w-3.5" /> {t("stock.product")}
            </Label>
            <Controller
              name="itemID"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="bg-background border-border h-12 rounded-xl">
                    <SelectValue placeholder={t("stock.selectProduct")} />
                  </SelectTrigger>
                  <SelectContent>
                    {items.map((i) => (
                      <SelectItem key={i.itemID} value={i.itemID.toString()}>
                        {i.itemName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.itemID && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.itemID.message}
              </p>
            )}
          </div>

          {/* Batch Number */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase flex items-center gap-2">
              <Hash className="h-3.5 w-3.5" /> {t("stock.batch")}
            </Label>
            <Input
              {...register("batchNumber")}
              className="bg-background border-border h-12 rounded-xl"
            />
            {errors.batchNumber && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.batchNumber.message}
              </p>
            )}
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase">
              {t("stock.quantity")}
            </Label>
            <Input
              type="number"
              {...register("quantity")}
              className="bg-background border-border h-12 rounded-xl text-primary font-bold"
            />
            {errors.quantity && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.quantity.message}
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase flex items-center gap-2">
              <CalendarIcon className="h-3.5 w-3.5" />{" "}
              {t("stock.productionDate")}
            </Label>
            <Input
              type="date"
              {...register("productionDate")}
              className="bg-background border-border h-12 rounded-xl [color-scheme:dark]"
            />
            {errors.productionDate && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.productionDate.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase flex items-center gap-2">
              <CalendarIcon className="h-3.5 w-3.5 text-destructive" />{" "}
              {t("stock.expiryDate")}
            </Label>
            <Input
              type="date"
              {...register("expiryDate")}
              className="bg-background border-border h-12 rounded-xl [color-scheme:dark]"
            />
            {errors.expiryDate && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.expiryDate.message}
              </p>
            )}
          </div>

          {/* Cost */}
          <div className="space-y-2 md:col-span-2">
            <Label className="text-muted-foreground text-xs font-bold uppercase flex items-center gap-2">
              <DollarSign className="h-3.5 w-3.5 text-emerald-500" />{" "}
              {t("stock.actualCost")}
            </Label>
            <Input
              step="0.01"
              type="number"
              {...register("actualCost")}
              className="bg-background border-border h-12 rounded-xl font-mono"
            />
            {errors.actualCost && (
              <p className="text-[10px] text-destructive font-bold">
                {errors.actualCost.message}
              </p>
            )}
          </div>

          <DialogFooter className="md:col-span-2 pt-6">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 rounded-2xl shadow-lg shadow-primary/20"
            >
              {isSubmitting ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : stockToEdit ? (
                t("common.edit")
              ) : (
                t("common.confirm")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function fetchStock() {
  throw new Error("Function not implemented.");
}

