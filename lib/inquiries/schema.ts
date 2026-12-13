import { z } from "zod";
import { CONTACT_CHANNELS } from "./types";
import { COUNTRIES } from "./countries";
import { contactErrorMessage, validateContact } from "./validation";
import { TOPIC_VALUES } from "./topics";

export const MAX_MESSAGE = 2000;
export const MIN_GENERAL_MESSAGE = 10;

const CHANNEL_NAMES = CONTACT_CHANNELS.map((c) => c.name) as [
  (typeof CONTACT_CHANNELS)[number]["name"],
  ...(typeof CONTACT_CHANNELS)[number]["name"][],
];

/** Who is asking and how to reach them. Shared by every inquiry kind. */
const contactShape = {
  name: z
    .string()
    .trim()
    .min(2, "Enter your name (2 to 80 characters).")
    .max(80, "Enter your name (2 to 80 characters)."),
  channel: z.enum(CHANNEL_NAMES, { error: "Choose a contact method." }),
  contact: z.string().trim().min(1, "Enter your contact details.").max(254),
  country: z
    .string()
    .refine((name) => COUNTRIES.some((c) => c.name === name), "Select your country."),
};

const optionalMessage = z
  .string()
  .trim()
  .max(MAX_MESSAGE, `Keep your message under ${MAX_MESSAGE} characters.`)
  .optional();

const requiredMessage = z
  .string({ error: "Write a short message." })
  .trim()
  .min(MIN_GENERAL_MESSAGE, `Write at least ${MIN_GENERAL_MESSAGE} characters.`)
  .max(MAX_MESSAGE, `Keep your message under ${MAX_MESSAGE} characters.`);

/**
 * Shared by the forms (field errors) and the server action (authority).
 * purchase: about an available work. waitlist: to hear if a reserved work becomes available.
 * general: commissions and questions, no work.
 */
export const inquirySchema = z
  .discriminatedUnion("kind", [
    z.object({
      kind: z.literal("purchase"),
      productId: z.uuid({ error: "This work could not be found." }),
      ...contactShape,
      message: optionalMessage,
    }),
    z.object({
      kind: z.literal("waitlist"),
      productId: z.uuid({ error: "This work could not be found." }),
      ...contactShape,
      message: optionalMessage,
    }),
    z.object({
      kind: z.literal("general"),
      topic: z.enum(TOPIC_VALUES, { error: "Choose a topic." }),
      ...contactShape,
      message: requiredMessage,
    }),
  ])
  .superRefine((v, ctx) => {
    if (!validateContact(v.channel, v.contact)) {
      ctx.addIssue({
        code: "custom",
        path: ["contact"],
        message: contactErrorMessage(v.channel),
      });
    }
  });

export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryData = z.output<typeof inquirySchema>;
export type InquiryKind = InquiryData["kind"];

export function fieldErrors(error: z.ZodError): Partial<Record<string, string>> {
  const out: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
