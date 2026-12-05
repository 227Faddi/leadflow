import { z } from "zod";
import { emailSchema } from "./fields.ts";

export const statuses = [
  "new",
  "contacted",
  "negotiating",
  "converted",
  "disqualified",
] as const;

export const industries = [
  "other",
  "technology",
  "healthcare",
  "finance",
  "retail",
  "hospitality",
  "food&Beverage",
  "education",
  "construction",
  "transportation",
  "realEstate",
  "manufacturing",
  "professional",
  "fitness",
  "automotive",
] as const;

export const createLeadSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty("Name is required.")
    .max(30, "Name cannot exceed 30 characters."),

  email: emailSchema,

  industry: z.enum(industries),

  phone: z
    .string()
    .trim()
    .min(7, "Invalid phone number: too short.")
    .max(15, "Invalid phone number: too long.")
    .regex(/^\+?[0-9\s\-()]+$/, "Invalid phone number format."),

  location: z
    .string()
    .trim()
    .nonempty("Location is required.")
    .max(30, "Location cannot exceed 30 characters."),
});

// Every field is optional, so a request only sends what changes
export const updateLeadSchema = createLeadSchema.partial();

export const updateLeadStatusSchema = z.object({
  status: z.enum(statuses),
});

export type Status = (typeof statuses)[number];
export type Industry = (typeof industries)[number];
export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type UpdateLeadStatusInput = z.infer<typeof updateLeadStatusSchema>;
