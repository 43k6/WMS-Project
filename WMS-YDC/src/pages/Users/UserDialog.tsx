import { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { personActions } from "@/core/Services/personService";
import { Person } from "@/core/types/person";
import { toast } from "sonner";
import {
  Loader2,
  UserCheck,
  Shield,
  User,
  Lock,
  Link as LinkIcon,
} from "lucide-react";
import { UserSlimDto, UserAddDto } from "@/core/types/Users";
import { userActions } from "@/core/Services/userService";

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userToEdit: UserSlimDto | null;
  onSuccess: () => void;
}

type UserFormInputs = UserAddDto;

export function UserDialog({
  open,
  onOpenChange,
  userToEdit,
  onSuccess,
}: UserDialogProps) {
  const { t } = useTranslation();
  const [people, setPeople] = useState<Person[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. تعريف الـ Validation Schema
  const userSchema = z.object({
    personID: z.number().min(1, t("validation.selectPerson")),
    username: z.string().min(3, t("validation.usernameLength")),
    role: z.string().min(1, t("validation.required")),
    isActive: z.boolean(),
    // كلمة المرور مطلوبة فقط عند إضافة مستخدم جديد
    password: userToEdit
      ? z.string().optional()
      : z.string().min(6, t("validation.passwordLength")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<UserFormInputs>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      personID: 0,
      username: "",
      password: "",
      role: "User",
      isActive: true,
    },
  });

  useEffect(() => {
    const fetchPeople = async () => {
      try {
        const res = await personActions.getAll();
        if (res.data) setPeople(res.data);
      } catch {
        toast.error(t("errors.fetchFailed"));
      }
    };

    if (open) {
      fetchPeople();
      reset(
        userToEdit
          ? {
              personID: userToEdit.personID,
              username: userToEdit.username,
              role: userToEdit.role,
              isActive: userToEdit.isActive,
              password: "",
            }
          : {
              personID: 0,
              username: "",
              password: "",
              role: "User",
              isActive: true,
            },
      );
    }
  }, [open, userToEdit, reset, t]);

  const onSubmit: SubmitHandler<UserFormInputs> = async (data) => {
    setIsSubmitting(true);
    try {
      const res = userToEdit
        ? await userActions.update(userToEdit.userID, data)
        : await userActions.add(data);

      if (res.success) {
        toast.success(res.message);
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(res.message);
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const serverMessage = error.response?.data?.message || error.message;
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
      <DialogContent className="sm:max-w-[550px] border-border/50 bg-popover/95 backdrop-blur-xl rounded-[2rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 pb-6 bg-primary/[0.03] border-b border-border/40">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <UserCheck className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight">
              {userToEdit
                ? t("users.dialog.editTitle")
                : t("users.dialog.createTitle")}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
          {/* Select Person */}
          {!userToEdit && (
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <LinkIcon className="h-3 w-3" />{" "}
                {t("users.dialog.selectPerson")}
              </Label>
              <Select
                onValueChange={(val) =>
                  setValue("personID", parseInt(val), { shouldValidate: true })
                }
              >
                <SelectTrigger
                  className={`h-12 rounded-xl bg-muted/30 ${errors.personID ? "border-destructive" : "border-border/50"}`}
                >
                  <SelectValue
                    placeholder={t("users.dialog.selectPersonPlaceholder")}
                  />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {people.map((p) => (
                    <SelectItem key={p.personID} value={p.personID.toString()}>
                      {p.fullName}{" "}
                      <span className="text-[10px] opacity-50 ml-1">
                        ({p.nationalID})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.personID && (
                <p className="text-[10px] text-destructive font-bold">
                  {errors.personID.message}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Username */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <User className="h-3 w-3" /> {t("users.dialog.username")}
              </Label>
              <Input
                {...register("username")}
                className={`h-12 rounded-xl bg-muted/30 ${errors.username ? "border-destructive" : "border-border/50"}`}
              />
              {errors.username && (
                <p className="text-[10px] text-destructive font-bold">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* Role */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Shield className="h-3 w-3" /> {t("users.dialog.role")}
              </Label>
              <Select
                value={watch("role")}
                onValueChange={(val) => setValue("role", val)}
              >
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Password */}
          {!userToEdit && (
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Lock className="h-3 w-3" /> {t("users.dialog.password")}
              </Label>
              <Input
                {...register("password")}
                type="password"
                className={`h-12 rounded-xl bg-muted/30 ${errors.password ? "border-destructive" : "border-border/50"}`}
              />
              {errors.password && (
                <p className="text-[10px] text-destructive font-bold">
                  {errors.password.message}
                </p>
              )}
            </div>
          )}

          {/* Status Switch */}
          <div dir="ltr" className="flex items-center justify-between p-4 rounded-2xl border border-border/50 bg-muted/20 mt-2">
            <Label
              className="text-sm font-bold cursor-pointer"
              htmlFor="active-status"
            >
              {t("users.dialog.activeStatus")}
            </Label>
            <Switch
              id="active-status"
              checked={watch("isActive")}
              onCheckedChange={(val) => setValue("isActive", val)}
              className="data-[state=checked]:bg-emerald-500"
            />
          </div>

          <DialogFooter className="pt-6 gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="rounded-xl h-12 font-bold px-6"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-xl h-12 font-bold shadow-lg shadow-primary/20 gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin h-5 w-5" />
              ) : (
                <UserCheck className="h-5 w-5" />
              )}
              {userToEdit
                ? t("users.dialog.submitUpdate")
                : t("users.dialog.submitCreate")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
