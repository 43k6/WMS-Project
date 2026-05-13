// src/pages/WarehousesPage.tsx
import React, { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Warehouse as WarehouseIcon,
  MapPin,
  Hash,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  MoreVertical,
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";

// Components
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WarehouseDialog } from "./WarehouseDialog";

// Core
import { useWarehouseStore } from "@/core/stores/warehouseStore";
import { warehouseActions } from "@/core/Services/warehouseService";
import { Warehouse } from "@/core/types/warehouse";
import { ColumnConfig, DataTablePage } from "@/components/DataTablePage";
import { useConfirm } from "@/hooks/useConfirm";

const WarehousesPage: React.FC = () => {
  const { t } = useTranslation();
  const { warehouses, isLoading, fetchWarehouses, removeWarehouse } =
    useWarehouseStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(
    null,
  );

  useEffect(() => {
    fetchWarehouses().catch(() => toast.error(t("errors.fetchFailed")));
  }, [fetchWarehouses, t]);

const { confirmDelete, showSuccess } = useConfirm();

const handleDelete = async (id: number) => {
  const warehouse = warehouses.find((w) => w.warehouseID === id);
  const name = warehouse?.warehouseName || "";

  // استخدام الـ Hook الموحد
  const isConfirmed = await confirmDelete(name);

  if (isConfirmed) {
    try {
      const response = await warehouseActions.delete(id);
      if (response.success) {
        removeWarehouse(id);
        showSuccess(t("warehouse.deleteSuccess"));
      } else {
        toast.error(response.message || t("warehouse.deleteFailed"));
      }
    } catch (error) {
      toast.error(t("errors.connectionError"));
    }
  }
};

  // --- Configuration ---
  const columns: ColumnConfig[] = [
    { header: t("warehouse.name"), align: "start" },
    { header: t("warehouse.location"), align: "start" },
    { header: t("warehouse.status"), align: "center" },
    { header: t("common.actions"), align: "end", width: "80px" },
  ];

  const filteredWarehouses = useMemo(() => {
    return warehouses.filter((w) =>
      [w.warehouseName, w.warehouseCode, w.location].some((val) =>
        val.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    );
  }, [warehouses, searchQuery]);

  // --- Row Renderer ---
  const renderRow = (warehouse: Warehouse) => (
    <TableRow
      key={warehouse.warehouseID}
      className="group/row hover:bg-primary/[0.02] border-b border-border/10 transition-colors"
    >
      <TableCell className="ps-12 py-6">
        <div className="flex flex-col gap-1">
          <span className="font-bold text-foreground group-hover/row:text-primary transition-colors duration-300">
            {warehouse.warehouseName}
          </span>
          <span className="text-[10px] text-muted-foreground/60 uppercase tracking-widest flex items-center gap-1.5 font-medium">
            <Hash className="h-3 w-3" /> {warehouse.warehouseCode}
          </span>
        </div>
      </TableCell>

      <TableCell className="py-6">
        <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground/80">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          {warehouse.location}
        </div>
      </TableCell>

      <TableCell className="py-6">
        <div className="flex justify-center">
          <span
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-tighter border transition-all duration-500 ${
              // تأكد من التحقق من القيمة سواء كانت boolean أو 1/0
              warehouse.isActive
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_20px_-5px_rgba(16,185,129,0.2)]"
                : "bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-[0_0_20px_-5px_rgba(244,63,94,0.2)]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full animate-pulse ${warehouse.isActive ? "bg-emerald-500" : "bg-rose-500"}`}
            />
            {warehouse.isActive ? t("common.active") : t("common.inactive")}
          </span>
        </div>
      </TableCell>

      <TableCell className="pe-12 py-6">
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
              >
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 p-2 rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl shadow-2xl"
            >
              <DropdownMenuItem
                className="gap-3 cursor-pointer py-3 rounded-xl focus:bg-primary/10 focus:text-primary transition-colors"
                onClick={() => {
                  setSelectedWarehouse(warehouse);
                  setIsDialogOpen(true);
                }}
              >
                <Edit2 className="h-4 w-4" />
                <span className="font-bold text-xs uppercase tracking-widest">
                  {t("common.edit")}
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1 bg-border/20" />
              <DropdownMenuItem
                className="gap-3 cursor-pointer py-3 rounded-xl focus:bg-destructive/10 text-destructive focus:text-destructive transition-colors"
                onClick={() => handleDelete(warehouse.warehouseID)}
              >
                <Trash2 className="h-4 w-4" />
                <span className="font-bold text-xs uppercase tracking-widest">
                  {t("common.delete")}
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );

  return (
    <>
      <DataTablePage
        title={t("nav.warehouses")}
        description={t("warehouse.manageDescription")}
        icon={<WarehouseIcon />}
        addButtonText={t("warehouse.addWarehouse")}
        onAdd={() => {
          setSelectedWarehouse(null);
          setIsDialogOpen(true);
        }}
        searchPlaceholder={t("warehouse.searchPlaceholder")}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoading={isLoading}
        onRefresh={fetchWarehouses}
        columns={columns}
        data={filteredWarehouses}
        renderRow={renderRow}
      />

      <WarehouseDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        warehouseToEdit={selectedWarehouse}
      />
    </>
  );
};

export default WarehousesPage;
