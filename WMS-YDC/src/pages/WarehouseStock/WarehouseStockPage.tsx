import React, { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Boxes,
  Package,
  Calendar,
  Edit2,
  Trash2,
  MoreVertical,
  ExternalLink,
  Warehouse as WarehouseIcon,
} from "lucide-react";

// Stores
import { useWarehouseStockStore } from "@/core/stores/useWarehouseStockStore";
import { useItemStore } from "@/core/stores/useItemStore";

// UI Components
import { WarehouseStock } from "@/core/types/warehouseStock";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WarehouseStockDialog } from "./WarehouseStockDialog";
import { DataTablePage, ColumnConfig } from "@/components/DataTablePage";

// Hooks & Utils
import { toast } from "sonner";
import Swal from "sweetalert2";
import { useWarehouseStore } from "@/core/stores/warehouseStore";
import { useConfirm } from "@/hooks/useConfirm";

const WarehouseStockPage: React.FC = () => {
  const { t } = useTranslation();

  // Stores Data
  const { stocks, isLoading, fetchStocks, deleteStock } =
    useWarehouseStockStore();
  const { items, fetchItems } = useItemStore();
  const { warehouses, fetchWarehouses } = useWarehouseStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState<WarehouseStock | null>(
    null,
  );

  // التحميل الأولي للبيانات المطلوبة لفك الرموز (IDs -> Names)
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchStocks(), fetchItems(), fetchWarehouses()]);
    };
    loadData();
  }, [fetchStocks, fetchItems, fetchWarehouses]);

  const columns: ColumnConfig[] = [
    { header: t("stock.item"), width: "30%", align: "start" },
    { header: t("stock.batch"), width: "20%", align: "start" },
    { header: t("stock.quantity"), width: "15%", align: "center" },
    { header: t("stock.dates"), width: "25%", align: "center" },
    { header: t("common.actions"), width: "10%", align: "end" },
  ];

  // دالة التأكيد الموحدة (UseConfirm Logic)
  const { confirmDelete, showSuccess } = useConfirm();

  const handleDelete = async (id: number) => {
    const stock = stocks.find((s) => s.warehouseStockID === id);
    const batchInfo = stock?.batchNumber || "";

    // 1. استخدام الـ Hook الموحد (يجب أن يكون معرّفاً في الأعلى)
    // نمرر العنوان والرسالة للـ Hook
    const isConfirmed = await confirmDelete(batchInfo);

    if (isConfirmed) {
      try {
        // 2. تنفيذ عملية الحذف من الـ Store
        const res = await deleteStock(id);

        if (res.success) {
          // 3. عرض رسالة النجاح (باستخدام toast أو showSuccess الموحدة عندك)
          showSuccess();
        } else {
          // 4. عرض خطأ السيرفر (مثل وجود قيود تكامل مرجعي)
          toast.error(res.message || t("stock.deleteFailed"));
        }
      } catch (error) {
        // 5. معالجة أخطاء الشبكة أو الأخطاء غير المتوقعة
        toast.error(t("errors.connectionError"));
      }
    }
  };

  // تصفية البيانات مع دعم البحث بالاسم بدلاً من الـ ID فقط
  const filteredData = useMemo(() => {
    return stocks.filter((s) => {
      const itemName = items.find((i) => i.itemID === s.itemID)?.itemName || "";
      const search = searchQuery.toLowerCase();

      return (
        s.batchNumber?.toLowerCase().includes(search) ||
        itemName.toLowerCase().includes(search) ||
        s.itemID?.toString().includes(search)
      );
    });
  }, [stocks, searchQuery, items]);

  return (
    <>
      <DataTablePage<WarehouseStock>
        title={t("nav.warehouseStock")}
        description={t("stock.manageDescription")}
        icon={<Boxes className="text-primary" />}
        addButtonText={t("stock.addStock")}
        onAdd={() => {
          setSelectedStock(null);
          setIsDialogOpen(true);
        }}
        searchPlaceholder={t("stock.searchPlaceholder")}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoading={isLoading}
        onRefresh={() => fetchStocks(true)}
        columns={columns}
        data={filteredData}
        renderRow={(stock) => {
          // جلب الأسماء بدلاً من الـ IDs
          const item = items.find((i) => i.itemID === stock.itemID);
          const warehouse = warehouses.find(
            (w) => w.warehouseID === stock.warehouseID,
          );

          return (
            <TableRow
              key={stock.warehouseStockID}
              className="group transition-all duration-300 border-b border-border/40 hover:bg-primary/[0.02] dark:hover:bg-primary/[0.04]"
            >
              {/* اسم المنتج والمستودع */}
              <TableCell className="ps-10 py-6">
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-[15px] text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                    {item?.itemName || `Item ID: ${stock.itemID}`}
                    <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-40" />
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground/60 bg-muted/50 w-fit px-2 py-0.5 rounded border border-border/50 flex items-center gap-1">
                    <WarehouseIcon className="h-3 w-3" />{" "}
                    {warehouse?.warehouseName || `WH: ${stock.warehouseID}`}
                  </span>
                </div>
              </TableCell>

              {/* رقم التشغيلة (Batch) */}
              <TableCell className="py-6">
                <div className="inline-flex items-center px-3 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-bold">
                  {stock.batchNumber}
                </div>
              </TableCell>

              {/* الكمية */}
              <TableCell className="py-6 text-center">
                <span className="text-lg font-black text-primary">
                  {stock.quantity}
                </span>
              </TableCell>

              {/* تواريخ الإنتاج والانتهاء */}
              <TableCell className="py-6 text-center">
                <div className="flex flex-col gap-1 items-center">
                  <div className="flex items-center gap-2 text-[11px] text-emerald-500">
                    <Calendar className="h-3 w-3" />
                    {new Date(stock.productionDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-red-400">
                    <Calendar className="h-3 w-3" />
                    {new Date(stock.expiryDate).toLocaleDateString()}
                  </div>
                </div>
              </TableCell>

              {/* قائمة الإجراءات */}
              <TableCell className="pe-10 py-6 text-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 rounded-2xl p-2 shadow-2xl"
                  >
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedStock(stock);
                        setIsDialogOpen(true);
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer"
                    >
                      <Edit2 className="h-4 w-4 text-primary" />
                      <span className="font-bold text-sm">
                        {t("common.edit")}
                      </span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => handleDelete(stock.warehouseStockID)}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer text-destructive focus:bg-destructive focus:text-destructive-foreground"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="font-bold text-sm">
                        {t("common.delete")}
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        }}
      />

      <WarehouseStockDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        stockToEdit={selectedStock}
      />
    </>
  );
};

export default WarehouseStockPage;
