import React, { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Package,
  Eye,
  Pencil,
  Trash2,
  BarcodeIcon,
  TrendingUp,
  Box,
} from "lucide-react";

import { useItemStore } from "@/core/stores/useItemStore";
import { Item } from "@/core/types/item";
import { useConfirm } from "@/hooks/useConfirm";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { DataTablePage, ColumnConfig } from "@/components/DataTablePage";
import ItemFormModal from "@/components/inventory/ItemFormModal";
import ItemDetailsModal from "@/components/inventory/ItemDetailsModal";

const ItemsListPage: React.FC = () => {
  const { t } = useTranslation();
  const { items, isLoading, fetchItems, deleteItem } = useItemStore();
  const { confirmDelete, showSuccess } = useConfirm();

  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const columns: ColumnConfig[] = [
    { header: t("items.itemName"), align: "start" },
    { header: t("items.barcode"), align: "center", width: "180px" },
    { header: t("items.averageCost"), align: "center", width: "120px" },
    { header: t("common.actions"), align: "end", width: "180px" },
  ];

  const filteredItems = useMemo(() => {
    return items.filter(
      (item) =>
        item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.barcode.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [items, searchQuery]);

  const handleDelete = async (item: Item) => {
    const isConfirmed = await confirmDelete(item.itemName);
    if (isConfirmed) {
      const res = await deleteItem(item.itemID);
      if (res?.success) {
        showSuccess(t("items.deleteSuccess"));
      }
    }
  };

  return (
    <div className="relative min-h-screen pb-20 bg-background text-foreground transition-colors duration-300">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 dark:bg-primary/5 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-[100px] -z-10" />

      <DataTablePage
        title={t("items.title")}
        description={t("items.viewDetails")}
        icon={<Box />}
        addButtonText={t("items.addNew")}
        onAdd={() => {
          setSelectedItem(null);
          setIsFormOpen(true);
        }}
        searchPlaceholder={t("items.searchPlaceholder")}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoading={isLoading}
        onRefresh={fetchItems}
        columns={columns}
        data={filteredItems}
        renderRow={(item: Item) => (
          <TableRow
            key={item.itemID}
            className="group border-b border-border hover:bg-muted/50 transition-all duration-300"
          >
            <TableCell className="ps-10 relative text-foreground">
              <div className="flex items-center gap-4">
                <div
                  className={`w-1 h-8 rounded-full transition-all duration-500 ${
                    item.isActive
                      ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                      : "bg-muted-foreground/30"
                  }`}
                />
                <div className="flex flex-col">
                  <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                    {item.itemName}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${
                        item.isActive
                          ? "bg-green-500/10 text-green-600 dark:text-green-500"
                          : "bg-red-500/10 text-red-600 dark:text-red-500"
                      }`}
                    >
                      {item.isActive
                        ? t("common.active")
                        : t("common.inactive")}
                    </span>
                  </div>
                </div>
              </div>
            </TableCell>

            <TableCell className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-muted/50 dark:bg-zinc-950/80 border border-border rounded-xl group-hover:border-primary/30 transition-all duration-500">
                <BarcodeIcon className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                <code className="text-xs font-mono text-muted-foreground group-hover:text-foreground">
                  {item.barcode}
                </code>
              </div>
            </TableCell>

            <TableCell className="text-center">
              <div className="flex items-center justify-center gap-2">
                <TrendingUp className="h-3 w-3 text-primary/40" />
                <span className="font-black text-foreground text-md">
                  {item.averageCost.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
                <span className="text-[8px] font-bold text-muted-foreground uppercase">
                  SAR
                </span>
              </div>
            </TableCell>

            <TableCell className="pe-10">
              <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground rounded-2xl border border-transparent hover:border-border transition-all"
                  onClick={() => {
                    setSelectedItem(item);
                    setIsDetailsOpen(true);
                  }}
                >
                  <Eye className="h-4.5 w-4.5" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 bg-blue-500/5 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl border border-transparent hover:border-blue-500/20 transition-all"
                  onClick={() => {
                    setSelectedItem(item);
                    setIsFormOpen(true);
                  }}
                >
                  <Pencil className="h-4.5 w-4.5" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 bg-red-500/5 hover:bg-red-500/10 text-red-600 dark:text-red-400 rounded-2xl border border-transparent hover:border-red-500/20 transition-all"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        )}
      />

      <ItemFormModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        item={selectedItem}
      />
      <ItemDetailsModal
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        item={selectedItem}
      />
    </div>
  );
};

export default ItemsListPage;
