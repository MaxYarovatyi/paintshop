"use client";
import { useState, useTransition } from "react";
import { submitInquiry } from "@/lib/actions/inquiries";
import { useRouter } from "next/navigation";
import { WAITLIST_BUTTON } from "@/lib/brand";
import { CONTACT_CHANNELS } from "@/lib/inquiries/types";
import { COUNTRIES } from "@/lib/inquiries/countries";
import { resolveContactMode } from "@/lib/inquiries/validation";
import { inquirySchema, fieldErrors, MAX_MESSAGE } from "@/lib/inquiries/schema";
import { INQUIRY_TOPICS, topicLabel, type InquiryTopic } from "@/lib/inquiries/topics";
import ContactFields from "./ContactFields";
import { FormGuardNote, useFormGuard } from "./useFormGuard";

/**
 * purchase: about an available work (message optional).
 * waitlist: compact form on a reserved work, contact details only.
 * general: commissions and questions with a topic and a required message, no work.
 */
export type InquiryFormVariant =
  | { kind: "purchase"; productId: string }
  | { kind: "waitlist"; productId: string }
  | { kind: "general"; defaultTopic?: InquiryTopic; defaultMessage?: string };

export default function InquiryForm({ variant }: { variant: InquiryFormVariant }) {
  const router = useRouter();
  const isGeneral = variant.kind === "general";
  const isWaitlist = variant.kind === "waitlist";
  const [topic, setTopic] = useState<InquiryTopic | "">(
    variant.kind === "general" ? (variant.defaultTopic ?? "") : "",
  );
  const [topicError, setTopicError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<string>(CONTACT_CHANNELS[0].name);
  const [contactValue, setContactValue] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [message, setMessage] = useState(variant.kind === "general" ? (variant.defaultMessage ?? "") : "");
  const [contactError, setContactError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [honeypot, setHoneypot] = useState("");
  const guard = useFormGuard();

  const country = COUNTRIES.find((c)=> c.code === countryCode);

  function handleChannelChange(next:string)
  {
    if(resolveContactMode(channel, contactValue) !== resolveContactMode(next, contactValue))
      setContactValue("");
    setChannel(next);
    setContactError(null);
  }

  function composeContact(): string {
    const raw = contactValue.trim();
    if(resolveContactMode(channel, raw) === "username") return raw;

    const compact = raw.replace(/[\s\-()]/g, "");
    if(compact.startsWith("+")) return compact;
    if(!country) return compact;

    const national = countryCode === "IT" ? compact : compact.replace(/^0/,"");
    return `${country.dialCode}${national}`;
  }

  function applyFieldErrors(f: Partial<Record<string, string>>) {
    setNameError(f.name ?? null);
    setTopicError(f.topic ?? null);
    setMessageError(f.message ?? null);
    setContactError(f.country ?? f.contact ?? f.channel ?? null);
  }

  function handleSubmit(e: React.FormEvent)
  {
    e.preventDefault();
    setError(null);

    const parsed = inquirySchema.safeParse({
      ...(variant.kind === "general"
        ? { kind: "general", topic: topic || undefined }
        : { kind: variant.kind, productId: variant.productId }),
      name,
      channel,
      contact: composeContact(),
      country: country?.name ?? "",
      message: message || undefined,
    });
    if (!parsed.success) {
      applyFieldErrors(fieldErrors(parsed.error));
      return;
    }
    applyFieldErrors({});

    startTransition(async () => {
      try {
        const result = await submitInquiry({
          ...parsed.data,
          website: honeypot,
          formToken: guard.formToken,
          turnstileToken: guard.turnstileToken,
        });
        if (result.ok) {
          router.push("/inquiry-received");
          return;
        }
        applyFieldErrors(result.fields ?? {});
        setError(result.error);
      } catch {
        setError("Your inquiry could not be sent. Please try again later.");
      }
    });
  }

  return (
     <form onSubmit={handleSubmit} className="relative space-y-4">
      {error && <p role="alert" className="text-red-700">{error}</p>}

      {isGeneral && (
        <div>
          <label htmlFor="inquiry-topic" className="text-caption text-ink-muted mb-2 block">Topic</label>
          <select id="inquiry-topic" value={topic} onChange={(e) => { setTopic(e.target.value as InquiryTopic | ""); setTopicError(null); }}
            required
            className="w-full min-h-11 border-b border-canvas-border bg-transparent py-2 text-base text-ink focus:border-ink">
            <option value="" disabled>Choose a topic</option>
            {INQUIRY_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>{topicLabel(t.value)}</option>
            ))}
          </select>
          {topicError && <p className="text-caption text-red-700 mt-1">{topicError}</p>}
        </div>
      )}

      <div>
        <p id="channel-label" className="text-caption text-ink-muted mb-2">Preferred contact method</p>
        <div role="group" aria-labelledby="channel-label" className="flex flex-wrap gap-2">
          {CONTACT_CHANNELS.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => handleChannelChange(c.name)}
              aria-pressed={channel === c.name}
              className={`min-h-11 px-3 border transition-colors ${
                channel === c.name ? "border-ink bg-ink text-canvas" : "border-canvas-border text-ink-muted"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" required maxLength={80}
        className="w-full min-h-11 border-b border-canvas-border bg-transparent py-2 text-base placeholder:text-ink-muted focus:border-ink" />
      {nameError && <p className="text-caption text-red-700 -mt-2">{nameError}</p>}

      <ContactFields
        channel={channel}
        value={contactValue}
        onValueChange={setContactValue}
        countryCode={countryCode}
        onCountryChange={setCountryCode}
        error={contactError}
      />

      {!isWaitlist && (
        <>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder={isGeneral ? "Your message" : "Message (optional)"} aria-label={isGeneral ? "Your message" : "Message (optional)"}
            rows={isGeneral ? 5 : 3} maxLength={MAX_MESSAGE} required={isGeneral}
            className="w-full border-b border-canvas-border bg-transparent py-2 text-base placeholder:text-ink-muted focus:border-ink" />
          {messageError && <p className="text-caption text-red-700 -mt-2">{messageError}</p>}
        </>
      )}

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off"
            value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      {guard.widget}

      <button type="submit" disabled={isPending || !guard.ready}
        className="w-full min-h-11 bg-ink text-canvas py-3 font-medium disabled:opacity-40 disabled:cursor-not-allowed">
        {isPending ? "Sending…" : isWaitlist ? WAITLIST_BUTTON : "Send inquiry"}
      </button>
      <FormGuardNote preparing={guard.preparing} failed={guard.failed} />
    </form>
  )
}