import Image from "next/image";
import Link from "next/link";
import { getInquiries, getPaintings } from "@/lib/supabase/queries";
import InquiryStatusSelect from "@/components/admin/InquiryStatusSelect";
import { PageHeader, Pill, card } from "@/components/admin/ui";
import { formatSource } from "@/lib/attribution/attribution";
import { contactLink } from "@/lib/inquiries/contactLink";
import { primaryImage } from "@/lib/hang";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import { INQUIRY_TYPES, type Inquiry, type InquiryType } from "@/lib/types/inquiry";
import { splitTopicMessage } from "@/lib/inquiries/topics";

const CLOSED = new Set(["closed_won", "closed_lost"]);
const VIEWS = [
  { key: "open", label: "Open", match: (i: Inquiry) => !CLOSED.has(i.status) },
  { key: "new", label: "New", match: (i: Inquiry) => i.status === "new" },
  { key: "all", label: "All", match: () => true },
] as const;

const CHANNEL_LABEL: Record<string, string> = {
  email: "Email",
  whatsapp: "WhatsApp",
  viber: "Viber",
  telegram: "Telegram",
  instagram: "Instagram",
};

const TYPE_LABEL: Record<InquiryType, string> = {
  purchase: "Purchase",
  waitlist: "Waitlist",
  commission: "Commission",
  general: "General",
};

/** Topic and visitor text of an inquiry. Only general and commission inquiries carry a topic line. */
function topicAndMessage(inq: Inquiry): { topic: string | null; message: string | null } {
  if (inq.type !== "general" && inq.type !== "commission") return { topic: null, message: inq.message };
  const { topic, body } = splitTopicMessage(inq.message);
  return { topic, message: body };
}

function sourceTitle(inq: Inquiry): string | undefined {
  const u = inq.utm;
  if (!u) return undefined;
  const parts = [
    u.campaign && `Campaign: ${u.campaign}`,
    u.landing_path && `Landing: ${u.landing_path}`,
    u.referrer_host && `Referrer: ${u.referrer_host}`,
    u.first_seen_at && `First seen: ${new Date(u.first_seen_at).toLocaleString()}`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join("\n") : undefined;
}

function ago(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string | string[]; view?: string | string[]; type?: string | string[] }>;
}) {
  const { source, view, type } = await searchParams;
  const activeSource = typeof source === "string" ? source : "";
  const activeType = INQUIRY_TYPES.find((t) => t === type) ?? "";
  const activeView = VIEWS.find((v) => v.key === view) ?? VIEWS[0];

  const [all, paintings] = await Promise.all([getInquiries(), getPaintings()]);
  const thumbs = new Map(paintings.map((p) => [p.id, primaryImage(p)?.storagePath ?? null]));
  const sources = Array.from(new Set(all.map((i) => i.source))).sort();
  const types = INQUIRY_TYPES.filter((t) => all.some((i) => i.type === t));
  // Status counts follow the source and type filters.
  const filtered = all.filter(
    (i) => (!activeSource || i.source === activeSource) && (!activeType || i.type === activeType),
  );
  const inquiries = filtered.filter(activeView.match);

  const href = (v: string, s: string, t: string = activeType) => {
    const q = new URLSearchParams();
    if (v !== "open") q.set("view", v);
    if (s) q.set("source", s);
    if (t) q.set("type", t);
    const qs = q.toString();
    return qs ? `/admin/inquiries?${qs}` : "/admin/inquiries";
  };
  const tab = (active: boolean) =>
    `inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm ${
      active ? "border-ink bg-ink text-canvas" : "border-canvas-border bg-white text-ink hover:border-ink"
    }`;

  return (
    <div>
      <PageHeader title="Inquiries" />

      <div className="mb-6 space-y-3">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {VIEWS.map((v) => (
            <Link key={v.key} href={href(v.key, activeSource)} aria-current={v === activeView ? "page" : undefined} className={tab(v === activeView)}>
              {v.label}
              <span className={v === activeView ? "text-canvas/70" : "text-ink-muted"}>{filtered.filter(v.match).length}</span>
            </Link>
          ))}
        </nav>
        {types.length > 1 && (
          <nav aria-label="Filter by type" className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-muted">Type:</span>
            <Link href={href(activeView.key, activeSource, "")} className={tab(!activeType)}>Any</Link>
            {types.map((t) => (
              <Link key={t} href={href(activeView.key, activeSource, t)} className={tab(activeType === t)}>{TYPE_LABEL[t]}</Link>
            ))}
          </nav>
        )}
        {sources.length > 1 && (
          <nav aria-label="Filter by source" className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-muted">Source:</span>
            <Link href={href(activeView.key, "")} className={tab(!activeSource)}>Any</Link>
            {sources.map((s) => (
              <Link key={s} href={href(activeView.key, s)} className={tab(activeSource === s)}>{s}</Link>
            ))}
          </nav>
        )}
      </div>

      {inquiries.length === 0 ? (
        <div className={`${card} p-10 text-center text-ink-muted`}>No inquiries here.</div>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((inq) => {
            const link = contactLink(inq.preferredChannel, inq.buyerContact);
            const thumb = inq.paintingId ? thumbs.get(inq.paintingId) : null;
            const isNew = inq.status === "new";
            const title = sourceTitle(inq);
            const { topic, message } = topicAndMessage(inq);
            return (
              <li key={inq.id} className={`${card} p-4 ${isNew ? "border-l-4 border-l-amber-500" : ""}`}>
                <div className="flex flex-wrap items-start gap-4">
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-mat">
                    {thumb && <Image src={getPaintingImageUrl(thumb)} alt="" fill sizes="64px" className="object-cover" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink">{inq.buyerName}</span>
                      {isNew && <Pill tone="warn">New</Pill>}
                      <Pill>{TYPE_LABEL[inq.type]}</Pill>
                      <span className="text-sm text-ink-muted">
                        {inq.buyerCountry} · {ago(inq.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      About{" "}
                      {inq.painting ? (
                        <Link href={`/admin/paintings/${inq.paintingId}/edit`} className="text-ink underline underline-offset-2">
                          {inq.painting.title}
                        </Link>
                      ) : inq.paintingId ? (
                        <span>a deleted painting</span>
                      ) : (
                        <span className="text-ink">{topic ?? TYPE_LABEL[inq.type].toLowerCase()}</span>
                      )}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                      <Pill>{CHANNEL_LABEL[inq.preferredChannel] ?? inq.preferredChannel}</Pill>
                      {link ? (
                        <a href={link} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline underline-offset-2">
                          {inq.buyerContact}
                        </a>
                      ) : (
                        <span className="font-medium text-ink">{inq.buyerContact}</span>
                      )}
                    </div>

                    {message && (
                      <p className="mt-3 whitespace-pre-line rounded-md bg-canvas-muted px-3 py-2 text-sm text-ink">{message}</p>
                    )}

                    <p className="mt-2 text-xs text-ink-muted">
                      Source:{" "}
                      <span title={title} className={title ? "cursor-help underline decoration-dotted underline-offset-4" : undefined}>
                        {formatSource(inq.source, inq.utm?.medium)}
                      </span>
                      {" · "}
                      {new Date(inq.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="w-full sm:w-auto">
                    <InquiryStatusSelect inquiryId={inq.id} status={inq.status} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
