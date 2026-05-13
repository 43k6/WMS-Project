import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Users,
  Mail,
  Phone,
  Edit2,
  Trash2,
  MoreVertical,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { usePersonStore } from "@/core/stores/personStore";
import { Person } from "@/core/types/person";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PersonDialog } from "./PersonDialog";
import { DataTablePage, ColumnConfig } from "@/components/DataTablePage";
import { Eye } from "lucide-react";
import { PersonDetailsDialog } from "./PersonDetailsDialog";

const PersonsPage: React.FC = () => {
  const { t } = useTranslation();
  const { people, isLoading, fetchPersons, removePerson } = usePersonStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewedPerson, setViewedPerson] = useState<Person | null>(null);

  useEffect(() => {
    fetchPersons();
  }, [fetchPersons]);

  // إعدادات الأعمدة مع توزيع المساحات
  const columns: ColumnConfig[] = [
    { header: t("person.fullName"), width: "35%", align: "start" },
    { header: t("person.contactInfo"), width: "35%", align: "start" },
    { header: t("person.nationalID"), width: "20%", align: "center" },
    { header: t("common.actions"), width: "10%", align: "end" },
  ];

  const filteredData = people.filter(
    (p) =>
      p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nationalID.includes(searchQuery),
  );

  return (
    <>
      <DataTablePage<Person>
        title={t("nav.persons")}
        description={t("person.manageDescription")}
        icon={<Users />}
        addButtonText={t("person.addPerson")}
        onAdd={() => {
          setSelectedPerson(null);
          setIsDialogOpen(true);
        }}
        searchPlaceholder={t("person.searchPlaceholder")}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoading={isLoading}
        onRefresh={() => fetchPersons()}
        columns={columns}
        data={filteredData}
        renderRow={(person) => (
          <TableRow
            key={person.personID}
            className={`
              group transition-all duration-300 border-b border-border/40 last:border-0
              /* خلفية تفاعلية: تستخدم لون الـ Primary بشفافية بسيطة جداً */
              hover:bg-primary/[0.03] dark:hover:bg-primary/[0.06]
            `}
          >
            {/* الاسم والمعرف */}
            <TableCell className="ps-10 py-6">
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-[15px] text-foreground group-hover:text-primary transition-colors duration-300 flex items-center gap-2">
                  {person.fullName}
                  <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-40 transition-opacity" />
                </span>
                <span className="text-[10px] font-mono text-muted-foreground/60 bg-muted/50 w-fit px-2 py-0.5 rounded border border-border/50">
                  ID: {person.personID}
                </span>
              </div>
            </TableCell>

            {/* معلومات التواصل - تتفاعل أيقوناتها عند الهوفر */}
            <TableCell className="py-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                  <div className="p-1 rounded-md bg-background border border-border/50 group-hover:border-primary/30 group-hover:text-primary transition-all">
                    <Mail className="h-3.5 w-3.5" />
                  </div>
                  {person.email}
                </div>
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                  <div className="p-1 rounded-md bg-background border border-border/50 group-hover:border-emerald-500/30 group-hover:text-emerald-500 transition-all">
                    <Phone className="h-3.5 w-3.5" />
                  </div>
                  {person.phone}
                </div>
              </div>
            </TableCell>

            {/* الرقم الوطني بتصميم الـ Badge */}
            <TableCell className="py-6 text-center">
              <div
                className={`
                inline-flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all duration-500
                bg-background/50 border-border/50 group-hover:border-primary/40 group-hover:shadow-[0_0_15px_rgba(var(--primary),0.1)]
              `}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="text-xs font-black font-mono tracking-wider text-muted-foreground group-hover:text-foreground">
                  {person.nationalID}
                </span>
              </div>
            </TableCell>

            {/* العمليات */}
            <TableCell className="pe-10 py-6 text-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-all border border-transparent hover:border-primary/20"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 bg-popover/95 backdrop-blur-xl border-border/50 rounded-2xl p-2 shadow-2xl animate-in zoom-in-95 duration-200"
                >
                  <DropdownMenuItem
                    onClick={() => {
                      setViewedPerson(person);
                      setIsViewOpen(true);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer focus:bg-primary/10 focus:text-primary group/item transition-all"
                  >
                    <Eye className="h-4 w-4 text-muted-foreground group-hover/item:text-primary transition-colors" />
                    <span className="font-bold text-sm">
                      {t("common.view")}
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedPerson(person);
                      setIsDialogOpen(true);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer focus:bg-primary focus:text-primary-foreground group/item transition-all"
                  >
                    <Edit2 className="h-4 w-4 text-primary" />
                    <span className="font-bold text-sm">
                      {t("common.edit")}
                    </span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="opacity-50" />

                  <DropdownMenuItem
                    onClick={() => removePerson(person.personID)}
                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer focus:bg-destructive focus:text-destructive-foreground text-destructive group/item transition-all"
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
        )}
      />

      <PersonDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        personToEdit={selectedPerson}
      />
      <PersonDetailsDialog
        open={isViewOpen}
        onOpenChange={setIsViewOpen}
        person={viewedPerson}
      />
    </>
  );
};

export default PersonsPage;
