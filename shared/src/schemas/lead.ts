import { z } from "zod";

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
    .min(1, "Name is required.")
    .max(30, "Name cannot exceed 30 characters."),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required.")
    .max(30, "Email cannot exceed 30 characters.")
    .pipe(z.email("Please enter a valid email address.")),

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
    .min(1, "Location is required.")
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
