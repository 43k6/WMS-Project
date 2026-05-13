import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import axios from "axios";
import {
  FolderPlus,
  Save,
  FileText,
  Check,
  ChevronsUpDown,
  Loader2,
} from "lucide-react";

// UI Components
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Store & Types
import { useCategoryStore } from "@/core/stores/useCategoryStore";
import { Category } from "@/core/types/category";

const CategoryFormModal: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
}> = ({ open, onOpenChange, category }) => {
  const { t, i18n } = useTranslation();
  const { categories, addCategory, updateCategory } = useCategoryStore();
  const isRtl = i18n.language === "ar";
  
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. تعريف الـ Validation Schema
  const categorySchema = z.object({
    categoryName: z.string().min(1, t("validation.required")),
    description: z.string().optional().nullable(),
    parentCategoryID: z.string().optional().nullable(),
  });

  type CategoryFormValues = z.infer<typeof categorySchema>;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      categoryName: "",
      description: "",
      parentCategoryID: "none",
    },
  });

  // 2. تحديث الحقول عند فتح المودال أو تغيير الفئة
  useEffect(() => {
    if (open) {
      if (category) {
        form.reset({
          categoryName: category.categoryName,
          description: category.description || "",
          parentCategoryID: category.parentCategoryID?.toString() || "none",
        });
      } else {
        form.reset({
          categoryName: "",
          description: "",
          parentCategoryID: "none",
        });
      }
    }
  }, [category, open, form]);

  // 3. دالة الإرسال
  const onSubmit = async (values: CategoryFormValues) => {
    setIsSubmitting(true);
    try {
      const formattedValues: Partial<Category> = {
        categoryName: values.categoryName,
        description: values.description,
        parentCategoryID:
          values.parentCategoryID === "none"
            ? null
            : Number(values.parentCategoryID),
      };

      const res = category?.categoryID
        ? await updateCategory(category.categoryID, formattedValues)
        : await addCategory(formattedValues);

      if (res) {
        toast.success(res.message || (category ? t("items.messages.updateSuccess") : t("items.messages.addSuccess")));
        onOpenChange(false);
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const serverMessage = error.response?.data || error.message;
        toast.error(serverMessage);
      } else {
        toast.error(t("errors.unexpectedError"));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-[480px] border-border/50 bg-popover/95 backdrop-blur-xl rounded-[2rem] shadow-2xl overflow-hidden" 
        dir={isRtl ? "rtl" : "ltr"}
      >
        <DialogHeader className="p-6 border-b border-border/40 bg-primary/[0.02]">
          <DialogTitle className="flex items-center gap-3 text-xl font-black">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <FolderPlus className="h-5 w-5 text-primary" />
            </div>
            {category ? t("categories.edit") : t("categories.addNew")}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-5">
            {/* اسم الفئة */}
            <FormField
              control={form.control}
              name="categoryName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase tracking-wider opacity-70">
                    {t("categories.name")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("categories.namePlaceholder")}
                      className="h-12 rounded-xl bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[10px] font-bold" />
                </FormItem>
              )}
            />

            {/* الفئة الأب (Combobox) */}
            <FormField
              control={form.control}
              name="parentCategoryID"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-xs font-bold uppercase tracking-wider opacity-70">
                    {t("categories.parentCategory")}
                  </FormLabel>
                  <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "h-12 w-full justify-between rounded-xl bg-muted/30 border-border/50 font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value && field.value !== "none"
                            ? categories.find(
                                (c) => c.categoryID.toString() === field.value
                              )?.categoryName
                            : t("categories.noParent")}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-xl shadow-xl border-border/50">
                      <Command>
                        <CommandInput placeholder={t("common.search")} className="h-11" />
                        <CommandList>
                          <CommandEmpty>{t("common.noData")}</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value="none"
                              onSelect={() => {
                                form.setValue("parentCategoryID", "none");
                                setPopoverOpen(false);
                              }}
                              className="rounded-lg m-1"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4 text-primary",
                                  field.value === "none" ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {t("categories.noParent")}
                            </CommandItem>
                            {categories
                              .filter((c) => c.categoryID !== category?.categoryID)
                              .map((c) => (
                                <CommandItem
                                  value={c.categoryName}
                                  key={c.categoryID}
                                  onSelect={() => {
                                    form.setValue("parentCategoryID", c.categoryID.toString());
                                    setPopoverOpen(false);
                                  }}
                                  className="rounded-lg m-1"
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4 text-primary",
                                      field.value === c.categoryID.toString() ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {c.categoryName}
                                </CommandItem>
                              ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage className="text-[10px] font-bold" />
                </FormItem>
              )}
            />

            {/* الوصف */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase tracking-wider opacity-70 flex items-center gap-2">
                    <FileText className="h-3 w-3" /> {t("categories.description")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("categories.descriptionPlaceholder")}
                      className="resize-none rounded-xl bg-muted/30 border-border/50 focus-visible:ring-primary/20"
                      rows={3}
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage className="text-[10px] font-bold" />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                className="h-12 rounded-xl font-bold px-6"
                onClick={() => onOpenChange(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button 
                type="submit" 
                className="h-12 flex-1 rounded-xl font-bold shadow-lg shadow-primary/20"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Save className={cn("h-4 w-4", isRtl ? "ml-2" : "mr-2")} />
                    {t("common.save")}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CategoryFormModal;