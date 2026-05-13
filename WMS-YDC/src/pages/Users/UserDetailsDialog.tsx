import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserSlimDto } from "@/core/types/Users";
import {
  ShieldCheck,
  User,
  Fingerprint,
  Activity,
  LucideIcon,
} from "lucide-react";

interface InfoItemProps {
  icon: LucideIcon;
  label: string;
  value: string | number | boolean | undefined;
  iconColorClass: string;
}

const InfoItem: React.FC<InfoItemProps> = ({
  icon: Icon,
  label,
  value,
  iconColorClass,
}) => (
  <div className="flex items-start gap-4 p-4 rounded-2xl border border-border/50 bg-muted/30 group hover:border-primary/30 transition-all duration-300">
    <div
      className={`p-2.5 rounded-xl bg-background border border-border/50 shadow-sm ${iconColorClass}`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
        {label}
      </span>
      <span className="text-sm font-semibold text-foreground">
        {typeof value === "boolean"
          ? value
            ? "Active"
            : "Inactive"
          : value || "---"}
      </span>
    </div>
  </div>
);

interface UserDetailsDialogProps {
  user: UserSlimDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UserDetailsDialog: React.FC<UserDetailsDialogProps> = ({
  user,
  open,
  onOpenChange,
}) => {
  const { t } = useTranslation();

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-border/50 bg-popover/95 backdrop-blur-xl rounded-[2rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 pb-6 bg-primary/[0.03] border-b border-border/40">
          <div className="flex items-center gap-5">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border-2 border-primary/20">
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <div className="flex flex-col">
              <DialogTitle className="text-2xl font-black tracking-tight">
                {user.username}
              </DialogTitle>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                {t(`users.roles.${user.role.toLowerCase()}`)}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 p-8">
          <InfoItem
            icon={User}
            label={t("users.table.username")}
            value={user.username}
            iconColorClass="text-blue-500"
          />
          <InfoItem
            icon={Fingerprint}
            label="Person ID"
            value={user.personID}
            iconColorClass="text-amber-500"
          />
          <InfoItem
            icon={Activity}
            label={t("users.table.status")}
            value={user.isActive}
            iconColorClass={
              user.isActive ? "text-emerald-500" : "text-rose-500"
            }
          />
        </div>

        <DialogFooter className="p-8 pt-0">
          <Button
            variant="secondary"
            onClick={() => onOpenChange(false)}
            className="w-full rounded-xl h-12 font-bold transition-colors"
          >
            {t("common.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
