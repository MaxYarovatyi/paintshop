// Turns a buyer's contact into a link the admin can click to reply. Only contacts that pass the
// same validation as the inquiry form become links, under schemes chosen here, so buyer input
// can never produce an arbitrary URL.
import { isValidEmail, isValidPhone, isValidUsername } from "./validation.ts";

export function contactLink(channel: string, contact: string): string | null {
  const value = contact.trim();
  const digits = value.replace(/[^\d]/g, "");
  const phone = isValidPhone(value);
  const user = isValidUsername(value) ? value.replace(/^@/, "") : null;

  switch (channel) {
    case "email":
      return isValidEmail(value) ? `mailto:${encodeURIComponent(value).replace("%40", "@")}` : null;
    case "whatsapp":
      return phone ? `https://wa.me/${digits}` : null;
    case "viber":
      return phone ? `viber://chat?number=%2B${digits}` : null;
    case "telegram":
      if (phone) return `https://t.me/+${digits}`;
      return user ? `https://t.me/${encodeURIComponent(user)}` : null;
    case "instagram":
      return user ? `https://instagram.com/${encodeURIComponent(user)}` : null;
    default:
      return null;
  }
}
