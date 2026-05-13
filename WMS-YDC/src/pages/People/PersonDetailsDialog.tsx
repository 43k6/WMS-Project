import React from "react";
import { useTranslation } from "react-i18next";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog"; 
import { Button } from "@/components/ui/button";
import { Person } from "@/core/types/person";
import { 
  Mail, Phone, ShieldCheck, MapPin, 
  UserCircle, LucideIcon 
} from "lucide-react";

interface InfoItemProps {
  icon: LucideIcon;
  label: string;
  value: string | undefined | null;
  iconColorClass: string;
}

// مكون فرعي داخلي لعرض بنود المعلومات
const InfoItem: React.FC<InfoItemProps> = ({ icon: Icon, label, value, iconColorClass }) => (
  <div className="flex items-start gap-4 p-4 rounded-2xl border border-border/50 bg-muted/30 group hover:border-primary/30 transition-all duration-300">
    <div className={`p-2.5 rounded-xl bg-background border border-border/50 shadow-sm ${iconColorClass}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
        {label}
      </span>
      <span className="text-sm font-semibold text-foreground break-all">
        {value || "---"}
      </span>
    </div>
  </div>
);

interface PersonDetailsDialogProps {
  person: Person | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PersonDetailsDialog: React.FC<PersonDetailsDialogProps> = ({ 
  person, 
  open, 
  onOpenChange 
}) => {
  const { t } = useTranslation();

  if (!person) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] border-border/50 bg-popover/95 backdrop-blur-xl rounded-[2rem] p-0 overflow-hidden shadow-2xl">
        {/* الهيدر بخلفية خفيفة متفاعلة مع الثيم */}
        <DialogHeader className="p-8 pb-6 bg-primary/[0.03] border-b border-border/40">
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center border-2 border-primary/20 shadow-inner">
              <UserCircle className="h-12 w-12 text-primary" />
            </div>
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-2xl font-black tracking-tight text-foreground">
                {person.fullName}
              </DialogTitle>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-muted text-muted-foreground border border-border/50">
                  ID: {person.personID}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* شبكة المعلومات */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-8">
          <InfoItem 
            icon={Mail} 
            label={t("person.email")} 
            value={person.email} 
            iconColorClass="text-blue-500 dark:text-blue-400" 
          />
          <InfoItem 
            icon={Phone} 
            label={t("person.phone")} 
            value={person.phone} 
            iconColorClass="text-emerald-500 dark:text-emerald-400" 
          />
          <InfoItem 
            icon={ShieldCheck} 
            label={t("person.nationalID")} 
            value={person.nationalID} 
            iconColorClass="text-amber-500 dark:text-amber-400" 
          />
          <InfoItem 
            icon={MapPin} 
            label={t("person.address")} 
            value={person.address} 
            iconColorClass="text-rose-500 dark:text-rose-400" 
          />
        </div>

        <DialogFooter className="p-8 pt-0">
          <Button 
            variant="secondary" 
            onClick={() => onOpenChange(false)}
            className="w-full rounded-xl h-12 font-bold hover:bg-muted-foreground/10 transition-colors"
          >
            {t("common.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};