import { useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { Checkbox } from "@/components/ui/checkbox";
import { warehouseActions } from "@/core/Services/warehouseService";
import { useWarehouseStore } from "@/core/stores/warehouseStore";
import { toast } from "sonner";
import { Loader2, Warehouse as WarehouseIcon } from "lucide-react";
import { Warehouse } from "@/core/types/warehouse";

const getWarehouseSchema = (t: TFunction) =>
  z.object({
    warehouseCode: z.string().min(2, t("validation.required")),
    warehouseName: z.string().min(3, t("validation.minLength3")),
    location: z.string().min(3, t("validation.required")),
    isActive: z.boolean().default(true),
  });

type WarehouseFormData = z.infer<ReturnType<typeof getWarehouseSchema>>;

interface WarehouseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warehouseToEdit: Warehouse | null;
}

export function WarehouseDialog({
  open,
  onOpenChange,
  warehouseToEdit,
}: WarehouseDialogProps) {
  const { t } = useTranslation();
  const { addWarehouse, updateWarehouse, fetchWarehouses } =
    useWarehouseStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WarehouseFormData>({
    resolver: zodResolver(getWarehouseSchema(t)),
    defaultValues: { isActive: true },
  });

  const isActiveValue = watch("isActive");

  useEffect(() => {
    if (open) {
      if (warehouseToEdit) {
        reset({
          warehouseCode: warehouseToEdit.warehouseCode,
          warehouseName: warehouseToEdit.warehouseName,
          location: warehouseToEdit.location,
          isActive: Boolean(warehouseToEdit.isActive),
        });
      } else {
        reset({
          warehouseCode: "",
          warehouseName: "",
          location: "",
          isActive: true,
        });
      }
    }
  }, [warehouseToEdit, reset, open]);

  const onSubmit = async (data: WarehouseFormData) => {
    try {
      const response = warehouseToEdit
        ? await warehouseActions.update(warehouseToEdit.warehouseID, data)
        : await warehouseActions.add(data);

      if (response.success) {
        if (warehouseToEdit) {
          updateWarehouse(response.data);
          toast.success(t("warehouse.updateSuccess"));
        } else {
          addWarehouse(response.data);
          toast.success(t("warehouse.addSuccess"));
        }
        await fetchWarehouses();
        onOpenChange(false);
      } else {
        toast.error(response.message || t("common.error"));
      }
    } catch (error) {
      toast.error(t("errors.connectionError"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-border/50 bg-background backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden p-0">
        <DialogHeader className="p-6 pb-4 border-b border-border/40 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <WarehouseIcon className="h-5 w-5" />
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {warehouseToEdit
                ? t("warehouse.editTitle")
                : t("warehouse.addTitle")}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground font-semibold px-1">
                {t("warehouse.code")}
              </Label>
              <Input
                {...register("warehouseCode")}
                className="bg-muted/30 border-border/50 focus:ring-2 focus:ring-primary/20 h-11 uppercase"
                placeholder="WH-001"
              />
              {errors.warehouseCode && (
                <p className="text-[11px] text-destructive font-medium px-1">
                  {errors.warehouseCode.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground font-semibold px-1">
                {t("warehouse.name")}
              </Label>
              <Input
                {...register("warehouseName")}
                className="bg-muted/30 border-border/50 focus:ring-2 focus:ring-primary/20 h-11"
              />
              {errors.warehouseName && (
                <p className="text-[11px] text-destructive font-medium px-1">
                  {errors.warehouseName.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground font-semibold px-1">
              {t("warehouse.location")}
            </Label>
            <Input
              {...register("location")}
              className="bg-muted/30 border-border/50 focus:ring-2 focus:ring-primary/20 h-11"
            />
            {errors.location && (
              <p className="text-[11px] text-destructive font-medium px-1">
                {errors.location.message}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-3 space-x-reverse bg-muted/40 p-4 rounded-xl border border-border/50 transition-colors hover:bg-muted/60">
            <Checkbox
              id="isActive"
              checked={isActiveValue}
              onCheckedChange={(checked) => setValue("isActive", !!checked)}
              className="h-5 w-5 rounded-md border-border/50 data-[state=checked]:bg-primary"
            />
            <div className="grid gap-1.5 leading-none">
              <Label
                htmlFor="isActive"
                className="text-sm font-bold leading-none cursor-pointer"
              >
                {t("warehouse.activateStatus")}
              </Label>
              <p className="text-[11px] text-muted-foreground font-medium">
                {t("warehouse.activateHint")}
              </p>
            </div>
          </div>

          <DialogFooter className="pt-4 gap-2 sm:gap-0">
            <Button
              variant="outline"
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-11 font-bold rounded-xl border-border/50 hover:bg-muted transition-all"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t("common.processing")}</span>
                </div>
              ) : warehouseToEdit ? (
                t("common.saveChanges")
              ) : (
                t("common.add")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
