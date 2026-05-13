import React, { ReactNode } from "react";
import { Search, Plus, RefreshCcw } from "lucide-react";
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
import { useTranslation } from "react-i18next";
import LogoLoader from "./LogoLoader";

export interface ColumnConfig {
  header: string;
  className?: string;
  width?: string;
  align?: "start" | "center" | "end";
}

interface DataTablePageProps<T> {
  title: string;
  description?: string;
  icon: ReactNode;
  addButtonText: string;
  onAdd: () => void;
  searchPlaceholder: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  onRefresh: () => void;
  columns: ColumnConfig[];
  data: T[];
  renderRow: (item: T) => ReactNode;
  noDataText?: string;
}

export function DataTablePage<T>({
  title,
  description,
  icon,
  addButtonText,
  onAdd,
  searchPlaceholder,
  searchQuery,
  setSearchQuery,
  isLoading,
  onRefresh,
  columns,
  data,
  renderRow,
  noDataText,
}: DataTablePageProps<T>) {
  const { t } = useTranslation();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      {/* Header Section - Enhanced with better hover & gradients */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div className="flex items-center gap-6 group/header">
          <div className="relative">
            {/* Dynamic Glow Effect */}
            <div className="absolute -inset-2 bg-gradient-to-r from-primary to-secondary rounded-2xl blur-lg opacity-10 group-hover/header:opacity-30 transition duration-700"></div>
            <div className="relative p-5 bg-card border border-border/40 rounded-3xl text-primary shadow-2xl dark:shadow-primary/5 group-hover/header:rotate-6 group-hover/header:scale-110 transition-all duration-500">
              {React.cloneElement(icon as React.ReactElement, {
                className: "h-9 w-9",
              })}
            </div>
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight text-foreground transition-all duration-300">
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground/60 text-xs font-bold tracking-[0.3em] uppercase group-hover/header:text-primary transition-colors duration-500">
                {description}
              </p>
            )}
          </div>
        </div>

        <Button
          onClick={onAdd}
          className="relative overflow-hidden h-14 px-10 rounded-[1.25rem] bg-primary hover:bg-primary/95 text-primary-foreground font-black shadow-[0_10px_30px_-10px_rgba(var(--primary),0.5)] transition-all hover:scale-105 active:scale-95 group"
        >
          {/* Shine effect on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          <Plus className="mr-3 h-6 w-6 group-hover:rotate-180 transition-transform duration-500" />
          <span className="tracking-wide uppercase text-sm">{addButtonText}</span>
        </Button>
      </div>

      {/* Modern Glass Filter Bar */}
      <div className="flex items-center gap-4 bg-card/40 backdrop-blur-3xl p-3 rounded-[2rem] border border-border/40 shadow-inner group/filter">
        <div className="relative flex-1 group">
          <Search className="absolute start-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary group-focus-within:scale-110 transition-all duration-300" />
          <Input
            className="ps-14 h-14 bg-background/30 border-transparent focus-visible:ring-offset-0 focus-visible:ring-primary/10 hover:bg-background/50 rounded-2xl transition-all placeholder:text-muted-foreground/40 font-medium"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-14 w-14 shrink-0 border-border/40 bg-background/40 hover:bg-primary/5 hover:text-primary hover:border-primary/20 rounded-2xl transition-all active:scale-90 duration-300"
        >
          <RefreshCcw
            className={`h-6 w-6 ${isLoading ? "animate-spin" : "group-active/filter:rotate-180 transition-transform duration-700"}`}
          />
        </Button>
      </div>

      {/* Main Table Container - Ultra Glassmorphism */}
      <div className="rounded-[2.5rem] border border-border/30 bg-card/20 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-black/40 overflow-hidden relative">
        <div className="overflow-x-auto ring-1 ring-white/5 rounded-[2.5rem]">
          <Table>
            <TableHeader className="bg-muted/40 backdrop-blur-md">
              <TableRow className="hover:bg-transparent border-b border-border/20">
                {columns.map((col, index) => (
                  <TableHead
                    key={index}
                    style={{ width: col.width }}
                    className={`py-8 font-black text-[10px] tracking-[0.3em] uppercase text-muted-foreground/70
                      ${col.align === "center" ? "text-center" : col.align === "end" ? "text-end" : "text-start"}
                      ${index === 0 ? "ps-12" : ""} 
                      ${index === columns.length - 1 ? "pe-12" : ""}
                      ${col.className || ""}`}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-[450px] border-none text-center"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <div className="relative group/loader">
                        {/* هالة ضوئية خلف اللوجو تتفاعل مع الثيم */}
                        <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full animate-pulse transition-all duration-1000 group-hover/loader:bg-primary/40"></div>
                        <div className="relative transform transition-transform duration-700 group-hover/loader:scale-110">
                          <LogoLoader />
                        </div>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : data.length > 0 ? (
                data.map((item) => renderRow(item))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-80 text-center border-none"
                  >
                    <div className="flex flex-col items-center gap-6 opacity-20 group/empty">
                      <Search className="h-16 w-16 text-muted-foreground transition-transform duration-700 group-hover/empty:scale-125 group-hover/empty:-rotate-12" />
                      <p className="text-lg font-black tracking-[0.2em] uppercase text-muted-foreground">
                        {noDataText || t("common.noData")}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}