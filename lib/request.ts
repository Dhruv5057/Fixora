import { z } from "zod";

export const services = [
  "Cleaning", "AC Repair", "Plumbing", "Electrician",
  "Painting", "Carpentry", "Appliance Repair", "Pest Control",
] as const;

export type Service = typeof services[number];

export function todayInIndia() {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
}

export function requestSchema(hi = false) {
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const invalidDate = t("Choose today or a future date.", "आज या आगे की तारीख चुनें।");
  return z.object({
    name: z.string().trim().min(2, t("Enter your full name.", "अपना पूरा नाम लिखें।")).max(90),
    phone: z.string().trim().regex(/^(?:\+91[ -]?)?[6-9]\d{9}$/,
      t("Enter a 10-digit Indian mobile number.", "10 अंकों का भारतीय मोबाइल नंबर लिखें।")),
    service: z.enum(services),
    area: z.string().trim().min(2, t("Enter your city or area.", "शहर या इलाका लिखें।")).max(120),
    date: z.string().date(invalidDate).refine(value => value >= todayInIndia(), invalidDate),
    language: z.enum(["English", "Hindi"]),
    notes: z.string().trim().max(800).optional()
  }).strict();
}

export type RequestDetails = z.infer<ReturnType<typeof requestSchema>>;
