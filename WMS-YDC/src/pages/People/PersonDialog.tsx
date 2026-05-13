import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

// UI Components
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormDialog } from "@/components/FormDialog";

// Core Logic & Types
import { personActions } from "@/core/Services/personService";
import { usePersonStore } from "@/core/stores/personStore";
import { useCountryStore } from "@/core/stores/countryStore";
import { getPersonSchema, Person, PersonFormData } from "@/core/types/person";

interface PersonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personToEdit: Person | null;
}

export function PersonDialog({
  open,
  onOpenChange,
  personToEdit,
}: PersonDialogProps) {
  const { t } = useTranslation();

  const { addPerson, updatePerson, fetchPersons } = usePersonStore();
  const {
    countries,
    fetchCountries,
  } = useCountryStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PersonFormData>({
    resolver: zodResolver(getPersonSchema(t)),
    mode: "onTouched",
  });

  // لمراقبة الأخطاء في حال فشل الإرسال صمتاً
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("Validation Errors:", errors);
    }
  }, [errors]);

  const selectedCountry = watch("countryID");

  useEffect(() => {
    if (open) fetchCountries();
  }, [open, fetchCountries]);

  useEffect(() => {
    if (open) {
      if (personToEdit) {
        reset({
          ...personToEdit,
          countryID: personToEdit.countryID.toString(),
        });
      } else {
        reset({
          nationalID: "",
          firstName: "",
          lastName: "",
          address: "",
          phone: "",
          email: "",
          countryID: "",
        });
      }
    }
  }, [personToEdit, reset, open]);

  const onSubmit = async (data: PersonFormData) => {
    try {
      const payload = { ...data, countryID: parseInt(data.countryID) };
      const response = personToEdit
        ? await personActions.update(personToEdit.personID, payload)
        : await personActions.add(payload);

      if (response.success && response.data) {
        if (personToEdit) {
          updatePerson(response.data as Person);
        } else {
          addPerson(response.data as Person);
        }
        toast.success(
          personToEdit ? t("person.updateSuccess") : t("person.addSuccess"),
        );
        await fetchPersons();
        onOpenChange(false);
      } else {
        toast.error(response.message || t("errors.unexpectedError"));
      }
    } catch (error) {
      toast.error(t("errors.connectionError"));
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={personToEdit ? t("person.editTitle") : t("person.addTitle")}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
      submitText={
        personToEdit ? t("common.saveChanges") : t("person.createAccount")
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* First Name */}
        <div className="space-y-2 text-start">
          <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
            {t("person.firstName")}
          </Label>
          <Input
            {...register("firstName")}
            placeholder={t("person.firstNamePlaceholder")}
            className={`h-11 bg-muted/40 border-border rounded-xl transition-all ${errors.firstName ? "border-destructive/50" : ""}`}
          />
          {errors.firstName && (
            <p className="text-[10px] text-destructive font-medium ps-1">{errors.firstName.message}</p>
          )}
        </div>

        {/* Last Name */}
        <div className="space-y-2 text-start">
          <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
            {t("person.lastName")}
          </Label>
          <Input
            {...register("lastName")}
            className={`h-11 bg-muted/40 border-border rounded-xl text-foreground ${errors.lastName ? "border-destructive/50" : ""}`}
          />
          {errors.lastName && (
            <p className="text-[10px] text-destructive font-medium ps-1">{errors.lastName.message}</p>
          )}
        </div>

        {/* National ID */}
        <div className="space-y-2 text-start">
          <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
            {t("person.nationalID")}
          </Label>
          <Input
            {...register("nationalID")}
            className={`h-11 bg-muted/40 border-border rounded-xl font-mono text-foreground ${errors.nationalID ? "border-destructive/50" : ""}`}
          />
          {errors.nationalID && (
            <p className="text-[10px] text-destructive font-medium ps-1">{errors.nationalID.message}</p>
          )}
        </div>

        {/* Country Selector */}
        <div className="space-y-2 text-start">
          <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
            {t("person.country")}
          </Label>
          <Select
            value={selectedCountry}
            onValueChange={(v) => setValue("countryID", v, { shouldValidate: true })}
          >
            <SelectTrigger className={`h-11 bg-muted/40 border-border rounded-xl ${errors.countryID ? "border-destructive/50" : ""}`}>
              <SelectValue placeholder={t("person.selectCountryPlaceholder")} />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border shadow-2xl rounded-xl">
              {countries.map((c) => (
                <SelectItem key={c.countryID} value={c.countryID.toString()} className="cursor-pointer">
                  {c.countryName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.countryID && (
            <p className="text-[10px] text-destructive font-medium ps-1">{errors.countryID.message}</p>
          )}
        </div>

        {/* Phone Number - أرقام فقط */}
<div className="space-y-2 text-start">
  <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
    {t("person.phone")}
  </Label>
  <Input
    {...register("phone")}
    type="text"
    inputMode="numeric" // يظهر لوحة مفاتيح الأرقام في الجوال
    placeholder="77* *** ***"
    onInput={(e) => {
      // يمنع إدخال أي شيء عدا الأرقام
      e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, "");
    }}
    className={`h-11 bg-muted/40 border-border rounded-xl text-foreground transition-all ${
      errors.phone ? "border-destructive/50" : ""
    }`}
  />
  {errors.phone && (
    <p className="text-[10px] text-destructive font-medium ps-1">
      {errors.phone.message}
    </p>
  )}
</div>

        {/* Email Address */}
        <div className="space-y-2 text-start">
          <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
            {t("person.email")}
          </Label>
          <Input
            {...register("email")}
            type="email"
            placeholder="name@example.com"
            className={`h-11 bg-muted/40 border-border rounded-xl text-foreground ${errors.email ? "border-destructive/50" : ""}`}
          />
          {errors.email && (
            <p className="text-[10px] text-destructive font-medium ps-1">{errors.email.message}</p>
          )}
        </div>

        {/* Full Address */}
        <div className="space-y-2 md:col-span-2 text-start">
          <Label className="text-foreground/70 font-bold text-[10px] uppercase tracking-widest ps-1">
            {t("person.address")}
          </Label>
          <Input
            {...register("address")}
            className={`h-11 bg-muted/40 border-border rounded-xl text-foreground ${errors.address ? "border-destructive/50" : ""}`}
          />
          {errors.address && (
            <p className="text-[10px] text-destructive font-medium ps-1">{errors.address.message}</p>
          )}
        </div>
      </div>
    </FormDialog>
  );
}