import React, { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Scale, Edit, Trash2 } from "lucide-react";

import { Unit } from "@/core/types/unit";
import { useUnitStore } from "@/core/stores/useUnitStore";
import { useConfirm } from "@/hooks/useConfirm";
import UnitFormModal from "./UnitFormModal";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { ColumnConfig, DataTablePage } from "@/components/DataTablePage";

const UnitsListPage: React.FC = () => {
  const { t } = useTranslation();

  // الاستهلاك من الـ Store
  const { units, isLoading, fetchUnits, deleteUnit } = useUnitStore();

  // استدعاء Hook الحذف المشترك
  const { confirmDelete, showSuccess } = useConfirm();

  // حالات التحكم في الواجهة
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);

  // جلب البيانات عند تحميل الصفحة
  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  // إعداد أعمدة الجدول
  const columns: ColumnConfig[] = [
    { header: "#", width: "80px", align: "center" },
    { header: t("units.unitName"), align: "start" },
    { header: t("units.unitSymbol"), align: "center", width: "150px" },
    { header: t("common.actions"), align: "end", width: "120px" },
  ];

  // تصفية البيانات بناءً على البحث
  const filteredUnits = useMemo(() => {
    return units.filter(
      (u) =>
        u.unitName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.unitSymbol.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [units, searchQuery]);

  // وظيفة فتح مودال التعديل
  const handleEdit = (unit: Unit) => {
    setSelectedUnit(unit);
    setIsModalOpen(true);
  };

  // وظيفة فتح مودال الإضافة
  const handleAddNew = () => {
    setSelectedUnit(null);
    setIsModalOpen(true);
  };

  // وظيفة الحذف باستخدام الـ Hook المشترك
  const handleDelete = async (unit: Unit) => {
    const isConfirmed = await confirmDelete(unit.unitName);

    if (isConfirmed) {
      const res = await deleteUnit(unit.unitID);
      if (res.success) {
        showSuccess();
      }
    }
  };

  return (
    <>
      <DataTablePage
        title={t("units.title")}
        description={t("units.manageDescription")}
        icon={<Scale />}
        addButtonText={t("units.addNew")}
        onAdd={handleAddNew}
        searchPlaceholder={t("common.search")}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoading={isLoading}
        onRefresh={() => fetchUnits(true)}
        columns={columns}
        data={filteredUnits}
        renderRow={(unit: Unit) => (
          <TableRow
            key={unit.unitID}
            className="group border-b border-border/50 hover:bg-muted/50 transition-colors"
          >
            {/* رقم الوحدة - استخدام text-muted-foreground ليعمل في الحالتين */}
            <TableCell className="ps-10 text-center font-mono text-muted-foreground">
              {unit.unitID}
            </TableCell>

            {/* اسم الوحدة - استخدام text-foreground بدلاً من text-white */}
            <TableCell className="font-bold text-foreground">
              {unit.unitName}
            </TableCell>

            {/* رمز الوحدة */}
            <TableCell className="text-center">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-xl text-xs font-black border border-primary/20">
                {unit.unitSymbol}
              </span>
            </TableCell>

            {/* أزرار التحكم */}
            <TableCell className="pe-10">
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(unit)}
                  // استخدام text-muted-foreground وألوان hover متوافقة
                  className="h-9 w-9 text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(unit)}
                  className="h-9 w-9 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        )}
      />

      {/* مودال الإضافة والتعديل */}
      <UnitFormModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        unit={selectedUnit}
      />
    </>
  );
};

export default UnitsListPage;
