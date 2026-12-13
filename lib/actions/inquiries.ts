"use server"
import { createAdminClient } from "../supabase/admin";
import { isFormTokenValid } from "../security/formToken";
import { verifyTurnstile } from "../security/turnstile";
import { getClientIp, hashIp } from "../security/ip";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../auth/requireAdmin";
import { INQUIRY_STATUSES } from "../inquiries/status";
import { sendTelegramNotification, escapeHtml } from "../notifications/telegram";
import { CONTACT_CHANNELS } from "../inquiries/types";
import { inquirySchema, fieldErrors } from "../inquiries/schema";
import { SITE_URL } from "../brand";
import { getInquiryAttribution } from "../attribution/server";
import { formatSource } from "../attribution/attribution";
import { composeTopicMessage, topicLabel, topicType } from "../inquiries/topics";

const statusSchema = z.enum(INQUIRY_STATUSES);

export type SubmitResult =
    | { ok: true }
    | { ok: false; error: string; fields?: Partial<Record<string, string>> };

const GENERIC_ERROR = "Your inquiry could not be sent. Please try again later.";
const MAX_PER_HOUR = 3;

export async function submitInquiry(input: unknown): Promise<SubmitResult> {
    const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

    try {
        // 1. Honeypot: bots fill it. Pretend success and drop.
        if (typeof raw.website === "string" && raw.website.trim() !== "") return { ok: true };

        // 2. Minimum fill time, proven by a signed timestamp. Dropped silently.
        if (!isFormTokenValid(raw.formToken)) return { ok: true };

        // 3. Cloudflare Turnstile.
        const ip = await getClientIp();
        if (!(await verifyTurnstile(raw.turnstileToken, ip))) {
            return { ok: false, error: GENERIC_ERROR };
        }

        // 4. Shape and content.
        const parsed = inquirySchema.safeParse(raw);
        if (!parsed.success) {
            return { ok: false, error: "Please check your details and try again.", fields: fieldErrors(parsed.error) };
        }
        const data = parsed.data;
        const { name, channel, contact, country } = data;

        const supabase = createAdminClient();

        // 5. Rate limit: at most 3 inquiries per hashed IP per hour, across all kinds.
        const ipHash = hashIp(ip);
        if (ipHash) {
            const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
            const { count, error: countError } = await supabase
                .from("inquiries")
                .select("id", { count: "exact", head: true })
                .eq("ip_hash", ipHash)
                .gte("created_at", since);
            if (countError) throw new Error(countError.message);
            if ((count ?? 0) >= MAX_PER_HOUR) return { ok: false, error: GENERIC_ERROR };
        }

        // 6. What the inquiry is about. Decided here, never by the browser.
        let row: { product_id: string | null; type: "purchase" | "waitlist" | "commission" | "general"; message: string | null };
        let heading: string;
        if (data.kind === "general") {
            row = {
                product_id: null,
                type: topicType(data.topic),
                message: composeTopicMessage(data.topic, data.message),
            };
            heading = `<b>New inquiry — ${escapeHtml(topicLabel(data.topic))}</b>`;
        } else {
            // purchase needs an available work, waitlist a reserved one.
            const required = data.kind === "purchase" ? "available" : "reserved";
            const product = await findInquirableProduct(supabase, data.productId, required);
            if (!product) return { ok: false, error: "This work is not available for inquiries." };
            row = { product_id: product.id, type: data.kind, message: data.message || null };
            heading = data.kind === "purchase"
                ? `<b>New inquiry</b>\n"${escapeHtml(product.title)}"`
                : `<b>New waitlist request</b>\n"${escapeHtml(product.title)}"`;
        }

        // Read from the server-set cookie and headers only, never from the form.
        const attribution = await getInquiryAttribution();

        const { error } = await supabase.from("inquiries").insert({
            ...row,
            buyer_name: name,
            buyer_contact: contact,
            buyer_country: country,
            status: "new",
            preferred_channel: channel,
            ip_hash: ipHash,
            source: attribution.source,
            utm: attribution.utm,
            referrer: attribution.referrer,
            landing_path: attribution.landingPath,
        });
        if (error) throw new Error(error.message);

        await notifyNewInquiry({
            heading, name, contact, country, channel,
            message: data.message || undefined,
            source: formatSource(attribution.source, attribution.medium),
        });
        return { ok: true };
    } catch (err) {
        console.error("submitInquiry error:", err instanceof Error ? err.message : err);
        return { ok: false, error: GENERIC_ERROR };
    }
}

/**
 * The work an inquiry may refer to, or null. Never trust title, slug or status sent by the
 * browser. The admin client bypasses RLS, so visibility is checked here: drafts, works in a
 * "coming" series and works not in the required status are refused.
 */
async function findInquirableProduct(
    supabase: ReturnType<typeof createAdminClient>,
    productId: string,
    requiredStatus: "available" | "reserved",
): Promise<{ id: string; title: string } | null> {
    const { data: product } = await supabase
        .from("products")
        .select("id, title, status, series:series_id(status)")
        .eq("id", productId)
        .maybeSingle();
    const series = product?.series as { status: string } | { status: string }[] | null | undefined;
    const seriesStatus = Array.isArray(series) ? series[0]?.status : series?.status;
    if (!product || product.status !== requiredStatus || seriesStatus === "coming") return null;
    return { id: product.id, title: product.title };
}

/** heading is trusted HTML built by the caller; every other value is escaped here. */
async function notifyNewInquiry(i: {
    heading: string; name: string; contact: string; country: string; channel: string; message?: string;
    source: string;
}) {
    const { heading, name, contact, country, channel, message, source } = i;
    const channelLabel = CONTACT_CHANNELS.find((c) => c.name === channel)?.label ?? channel;
    await sendTelegramNotification(
        `${heading}\n\n` +
        `Name: ${escapeHtml(name)}\n` +
        `Contact: ${escapeHtml(contact)}\n` +
        `Country: ${escapeHtml(country)}\n` +
        `Prefers: ${escapeHtml(channelLabel)}\n` +
        `Source: ${escapeHtml(source)}` +
        (message ? `\nMessage: ${escapeHtml(message)}` : "") +
        `\n\n<a href="${escapeHtml(SITE_URL + "/admin/inquiries")}">Open inquiries</a>`
    );
}

export async function updateInquiryStatus(id: string, status: string) {
    const { supabase } = await requireAdmin();
    const parsedId = z.uuid().safeParse(id);
    const parsedStatus = statusSchema.safeParse(status);
    if (!parsedId.success || !parsedStatus.success) throw new Error("Invalid status");

    // Updates the inquiry and writes its inquiry_events row in one transaction.
    const { error } = await supabase.rpc("set_inquiry_status", {
        p_inquiry_id: parsedId.data,
        p_status: parsedStatus.data,
    });
    if (error) throw new Error(error.message);
    revalidatePath("/admin/inquiries");
}
