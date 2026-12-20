import { z } from "zod"

export const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^(\+63|0)\s?9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/,
    "Enter a PH mobile number, e.g. +63 917 555 0142"
  )

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
})

export const signupSchema = z
  .object({
    full_name: z.string().trim().min(2, "Enter your full name"),
    phone: phoneSchema,
    email: z.email("Enter a valid email address"),
    password: z.string().min(8, "Use at least 8 characters"),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  })

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name"),
  phone: phoneSchema,
  email: z.email("Enter a valid email address"),
  notes: z.string().trim().max(500, "Keep notes under 500 characters"),
})

export const serviceSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a service name"),
    description: z.string().trim().max(160, "Keep it under 160 characters"),
    duration_min: z
      .number({ error: "Enter a duration" })
      .int("Use whole minutes")
      .min(15, "At least 15 minutes")
      .max(240, "At most 4 hours"),
    price_min: z.number({ error: "Enter a price" }).min(0, "Cannot be negative"),
    price_max: z.number({ error: "Enter a price" }).min(0, "Cannot be negative"),
    active: z.boolean(),
  })
  .refine((values) => values.price_max >= values.price_min, {
    path: ["price_max"],
    message: "Must be at least the minimum price",
  })

export type LoginValues = z.infer<typeof loginSchema>
export type SignupValues = z.infer<typeof signupSchema>
export type ProfileValues = z.infer<typeof profileSchema>
export type ServiceValues = z.infer<typeof serviceSchema>
