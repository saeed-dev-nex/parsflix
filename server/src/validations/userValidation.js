import { z } from "zod";
const genderEnum = z.enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]);
export const updateProfileSchema = z.object({
  // B17: name used to be REQUIRED, so a client that only wanted to change
  // dateOfBirth/gender got a 400 ("نام الزامی است"). It is optional now;
  // when present it must still be a non-empty string of <= 100 chars.
  name: z
    .string()
    .min(1, { message: "نام نمی‌تواند خالی باشد" })
    .max(100, { message: "نام نمی‌تواند بیشتر از 100 کاراکتر باشد" })
    .optional(),
  // Todo: add Profile Picture and other filed
  dateOfBirth: z.coerce.date().optional().nullable(),
  gender: genderEnum.optional().nullable(),
});
