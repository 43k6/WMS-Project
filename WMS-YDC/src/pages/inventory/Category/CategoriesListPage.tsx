/**
 * CategoriesListPage.tsx
 * تم التحديث لاستخدام useConfirm وإصلاح وظيفة التحديث.
 */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Edit,
  FolderTree,
  Layers,
  Trash2,
  FileText,
  RefreshCw,
} from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

// Store & Hooks & Types
import { useCategoryStore } from "@/core/stores/useCategoryStore";
import { useConfirm } from "@/hooks/useConfirm"; // استدعاء الـ Hook المشترك
import CategoryFormModal from "./CategoryFormModal";
import { cn } from "@/lib/utils";
import { Category } from "@/core/types/category";
import LogoLoader from "@/components/LogoLoader";

interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
}

const buildCategoryTree = (
  nodes: Category[],
  parentId: number | null = null,
): CategoryTreeNode[] => {
  return nodes
    .filter((node) => node.parentCategoryID === parentId)
    .map((node) => ({
      ...node,
      children: buildCategoryTree(nodes, node.categoryID),
    }));
};

const CategoriesListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { categories, isLoading, fetchCategories, deleteCategory } = useCategoryStore();
  
  // استدعاء Hook الحذف المشترك
  const { confirmDelete, showSuccess } = useConfirm();

  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const isRtl = i18n.language === "ar";

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const toggleExpand = (id: number): void => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEdit = (category: Category): void => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleAddNew = (): void => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  // إصلاح دالة التحديث: نمرر true لفرض جلب البيانات من السيرفر
  const handleRefresh = useCallback(async () => {
    await fetchCategories(true);
  }, [fetchCategories]);

  // تحديث دالة الحذف لتستخدم useConfirm
  const handleDelete = async (category: Category) => {
    const isConfirmed = await confirmDelete(category.categoryName);

    if (isConfirmed) {
      try {
        const res = await deleteCategory(category.categoryID);
        if (res.success) {
          showSuccess(t("items.deleteSuccess") || "تم الحذف بنجاح");
        } else {
          toast.error(res.message || t("common.error"));
        }
      } catch (error) {
        toast.error(t("common.error"));
      }
    }
  };

  const categoryTree = useMemo((): CategoryTreeNode[] => {
    if (searchQuery) {
      const filtered = categories.filter((c) =>
        c.categoryName.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      return filtered.map((c) => ({ ...c, children: [] }));
    }
    return buildCategoryTree(categories);
  }, [categories, searchQuery]);

  const renderTreeRows = (
    nodes: CategoryTreeNode[],
    level = 0,
  ): React.ReactNode[] => {
    return nodes.map((cat) => {
      const hasChildren = cat.children && cat.children.length > 0;
      const isExpanded = !!expandedIds[cat.categoryID];

      return (
        <React.Fragment key={cat.categoryID}>
          <TableRow className="group hover:bg-muted/5 transition-colors">
            <TableCell className="font-medium">
              <div
                className="flex items-center gap-2"
                style={{
                  paddingRight: isRtl ? `${level * 24}px` : "12px",
                  paddingLeft: !isRtl ? `${level * 24}px` : "12px",
                }}
              >
                {hasChildren ? (
                  <button
                    onClick={() => toggleExpand(cat.categoryID)}
                    className="p-1 hover:bg-muted rounded transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className={cn("h-4 w-4", isRtl && "rotate-180")} />
                    )}
                  </button>
                ) : (
                  <div className="w-6" />
                )}
                <Layers className="h-4 w-4 text-primary/70" />
                <span>{cat.categoryName}</span>
              </div>
            </TableCell>

            <TableCell className="hidden md:table-cell text-muted-foreground max-w-[300px] truncate">
              <div className="flex items-center gap-2">
                <FileText className="h-3 w-3 opacity-50" />
                <span className="text-sm italic">{cat.description || "---"}</span>
              </div>
            </TableCell>

            <TableCell className={isRtl ? "text-left" : "text-right"}>
              <div className="flex items-center justify-end gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(cat)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(cat)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
          {hasChildren && isExpanded && renderTreeRows(cat.children, level + 1)}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="p-6 space-y-6" dir={isRtl ? "rtl" : "ltr"}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold flex items-center gap-2 tracking-tight">
            <FolderTree className="h-6 w-6 text-primary" />
            {t("categories.title")}
          </h1>
        </div>
        <Button onClick={handleAddNew} className="gap-2 shadow-sm">
          <Plus className="h-4 w-4" /> {t("categories.addNew")}
        </Button>
      </div>

      <Card className="shadow-sm border-muted/60">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70", isRtl ? "right-3" : "left-3")} />
              <Input
                placeholder={t("common.search")}
                className={cn("bg-muted/10", isRtl ? "pr-10" : "pl-10")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" onClick={handleRefresh} disabled={isLoading} className="shrink-0 shadow-sm">
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0 border-t border-muted/40">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className={isRtl ? "text-right" : "text-left"}>{t("categories.name")}</TableHead>
                <TableHead className="hidden md:table-cell text-right">{t("categories.description")}</TableHead>
                <TableHead className={isRtl ? "text-left" : "text-right"}>{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3} className="p-0"><LogoLoader /></TableCell>
                </TableRow>
              ) : categoryTree.length > 0 ? (
                renderTreeRows(categoryTree)
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-20 text-muted-foreground italic">
                    {t("common.noData")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CategoryFormModal 
        open={isModalOpen} 
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if(!open) setSelectedCategory(null);
        }} 
        category={selectedCategory} 
      />
    </div>
  );
};

export default CategoriesListPage;