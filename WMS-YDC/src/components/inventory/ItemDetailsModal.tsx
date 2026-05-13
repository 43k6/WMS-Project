import React from "react";
import { useTranslation } from "react-i18next";
import BarcodeGenerator from "react-barcode"; // استيراد مولد الباركود
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Divider,
} from "@mui/material";
import {
  X,
  Package,
  Scale,
  Tags,
  Calendar,
  User,
  CheckCircle2,
  AlertCircle,
  LucideIcon,
  DollarSign,
} from "lucide-react";
import { Item } from "@/core/types/item";

interface ItemDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item | null;
}

interface DetailItemProps {
  icon: LucideIcon;
  label: string;
  value: string | number | undefined;
  color?: string;
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({
  open,
  onOpenChange,
  item,
}) => {
  const { t } = useTranslation();

  if (!item) return null;

  const DetailItem = ({
    icon: Icon,
    label,
    value,
    color = "text-muted-foreground",
  }: DetailItemProps) => (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 dark:bg-white/[0.02] border border-border dark:border-white/5 hover:bg-muted/50 dark:hover:bg-white/[0.04] transition-all">
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-xl bg-background dark:bg-zinc-950 border border-border dark:border-white/10 ${color}`}
        >
          <Icon size={18} />
        </div>
        <span className="text-sm font-medium text-muted-foreground dark:text-zinc-500">
          {label}
        </span>
      </div>
      <span className="text-sm font-bold text-foreground dark:text-white tracking-wide">
        {value ?? "—"}
      </span>
    </div>
  );

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      maxWidth="sm"
      fullWidth
      // هذا الجزء هو المسؤول عن ربط MUI بالـ Tailwind Dark Mode
      className={
        document.documentElement.classList.contains("dark") ? "dark" : ""
      }
      slotProps={{
        paper: {
          className:
            "!bg-background dark:!bg-zinc-950 !text-foreground border border-border dark:border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden transition-all duration-300",
          style: { backgroundImage: "none" },
        },
      }}
    >
      <DialogTitle className="relative p-6 flex items-center justify-between bg-gradient-to-b from-primary/5 to-transparent border-b border-border/50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 text-primary shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)]">
            <Package size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-foreground leading-tight">
              {item.itemName}
            </h2>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold mt-0.5">
              {t("items.viewDetails")}
            </p>
          </div>
        </div>
        <IconButton
          onClick={() => onOpenChange(false)}
          className="bg-muted/50 hover:bg-red-500/20 hover:text-red-500 transition-all rounded-xl text-muted-foreground"
        >
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent className="p-6 space-y-4 bg-background dark:bg-zinc-950">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
          <div className="p-4 rounded-[2rem] bg-muted/20 border border-border flex flex-col items-center justify-center overflow-hidden">
            <div className="bg-white p-2 rounded-xl shadow-sm">
              <BarcodeGenerator
                value={item.barcode || "000000"}
                width={1.5}
                height={50}
                displayValue={true}
                fontSize={12}
                background="transparent"
              />
            </div>
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-3">
              {t("items.barcode")}
            </p>
          </div>

          <div
            className={`p-4 rounded-[2rem] border border-border text-center flex flex-col items-center justify-center ${
              item.isActive ? "bg-green-500/5" : "bg-red-500/5"
            }`}
          >
            {item.isActive ? (
              <CheckCircle2 className="mb-2 text-green-500" size={32} />
            ) : (
              <AlertCircle className="mb-2 text-red-500" size={32} />
            )}
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">
              {t("items.status")}
            </p>
            <p
              className={`text-sm font-black ${item.isActive ? "text-green-500" : "text-red-500"}`}
            >
              {item.isActive ? t("common.active") : t("common.inactive")}
            </p>
          </div>
        </div>

        <Divider className="border-border opacity-50" />

        <div className="space-y-2">
          <DetailItem
            icon={Tags}
            label={t("items.categoryID")}
            value={`#${item.categoryID}`}
            color="text-blue-600 dark:text-blue-400"
          />
          <DetailItem
            icon={Scale}
            label={t("items.unitID")}
            value={`#${item.unitID}`}
            color="text-orange-600 dark:text-orange-400"
          />
          <DetailItem
            icon={AlertCircle}
            label={t("items.reorderPoint")}
            value={item.reorderPoint}
            color="text-yellow-600 dark:text-yellow-400"
          />
          <DetailItem
            icon={User}
            label={t("common.createdBy")}
            value={item.createdBy}
            color="text-purple-600 dark:text-purple-400"
          />
        </div>

        <div className="mt-6 p-6 rounded-[2rem] bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg text-primary">
              <DollarSign size={20} />
            </div>
            <span className="text-sm font-bold text-muted-foreground">
              {t("items.averageCost")}
            </span>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-foreground">
              {item.averageCost.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </span>
            <span className="text-[10px] font-bold text-primary ml-1 uppercase">
              SAR
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default ItemDetailsModal;
