export interface Person {
  personID: number;
  nationalID: string;
  firstName: string;
  lastName: string;
  address: string;
  phone: string;
  email: string;
  countryID: number;
  fullName: string;
}

import { TFunction } from "i18next";
import * as z from "zod";

export const getPersonSchema = (t: TFunction) => z.object({
  nationalID: z.string()
    .min(5, t("person.validation.nationalIdMin"))
    .regex(/^\d+$/, t("person.validation.numbersOnly")),
  firstName: z.string().min(2, t("person.validation.firstNameShort")),
  lastName: z.string().min(2, t("person.validation.lastNameShort")),
  address: z.string().min(10, t("person.validation.addressDetailed")),
// في ملف person.ts داخل getPersonSchema
phone: z
  .string()
  .min(1, t("validation.required"))
  .regex(/^[0-9]+$/, t("validation.numbersOnly")), // تعبير نمطي للأرقام فقط
  // 
  email: z.string().email(t("person.validation.invalidEmail")),
  countryID: z.string().min(1, t("person.validation.selectCountry")),
});

// تعريف الـ Type المستخرج من الـ Schema للاستخدام في Form
export type PersonFormData = z.infer<ReturnType<typeof getPersonSchema>>;