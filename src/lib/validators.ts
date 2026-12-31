import { z } from "zod";

export const serviceCategorySchema = z.enum([
  "HAIR",
  "SKIN",
  "GROOMING",
  "NAILS",
]);

export const createServiceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only use lowercase letters, numbers, and hyphens"),
  code: z.string().trim().min(1, "Code is required").max(10),
  name: z.string().trim().min(2, "Service name must be at least 2 characters"),
  category: serviceCategorySchema,
  description: z.string().trim().min(5, "Description is too short"),
  durationMinutes: z.coerce
    .number()
    .int("Duration must be a whole number")
    .min(10, "Duration must be at least 10 minutes")
    .max(300, "Duration cannot exceed 300 minutes"),
  priceInr: z.coerce
    .number()
    .int("Price must be a whole rupee amount")
    .min(1, "Price must be at least ₹1"),
  featured: z.boolean().optional().default(false),
});

export const updateServiceSchema = createServiceSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const createBookingSchema = z.object({
  serviceId: z.string().trim().min(1, "Please select a service"),
  slotId: z.string().trim().min(1, "Please select an open time slot"),
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)"),
  customerEmail: z.email("Please enter a valid email address"),
  customerPhone: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, "").length >= 10,
      "Please enter a valid 10-digit phone number"
    ),
});

export const updateBookingSchema = z.object({
  slotId: z.string().trim().min(1).optional(),
  status: z.enum(["PENDING_PAYMENT", "CONFIRMED", "CANCELLED"]).optional(),
});
