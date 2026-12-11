import Image from "next/image";
import Link from "next/link";
import { getInquiries, getPaintings } from "@/lib/supabase/queries";
import InquiryStatusSelect from "@/components/admin/InquiryStatusSelect";
import { PageHeader, Pill, card } from "@/components/admin/ui";
import { formatSource } from "@/lib/attribution/attribution";
import { contactLink } from "@/lib/inquiries/contactLink";
import { primaryImage } from "@/lib/hang";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import type { Inquiry } from "@/lib/types/inquiry";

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
  searchParams: Promise<{ source?: string | string[]; view?: string | string[] }>;
}) {
  const { source, view } = await searchParams;
  const activeSource = typeof source === "string" ? source : "";
  const activeView = VIEWS.find((v) => v.key === view) ?? VIEWS[0];

  const [all, paintings] = await Promise.all([getInquiries(), getPaintings()]);
  const thumbs = new Map(paintings.map((p) => [p.id, primaryImage(p)?.storagePath ?? null]));
  const sources = Array.from(new Set(all.map((i) => i.source))).sort();
  const bySource = activeSource ? all.filter((i) => i.source === activeSource) : all;
  const inquiries = bySource.filter(activeView.match);

  const href = (v: string, s: string) => {
    const q = new URLSearchParams();
    if (v !== "open") q.set("view", v);
    if (s) q.set("source", s);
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
              <span className={v === activeView ? "text-canvas/70" : "text-ink-muted"}>{bySource.filter(v.match).length}</span>
            </Link>
          ))}
        </nav>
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
                      ) : (
                        <span>a deleted painting</span>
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

                    {inq.message && (
                      <p className="mt-3 whitespace-pre-line rounded-md bg-canvas-muted px-3 py-2 text-sm text-ink">{inq.message}</p>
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
