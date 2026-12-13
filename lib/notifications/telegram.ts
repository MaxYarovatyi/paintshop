export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

export async function sendTelegramNotification(text:string) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if(!token || !chatId){
        console.log("Telegram notification not configured");
        return;
    }
    try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({chat_id: chatId, text, parse_mode: "HTML", link_preview_options: { is_disabled: true }}),
        });
        if (!res.ok) {
            // Log Telegram's own description only. The URL holds the bot token, so it is never logged.
            let description = "";
            try {
                const data = (await res.json()) as { description?: unknown };
                if (typeof data.description === "string") description = data.description;
            } catch {
                // Body was not JSON; the status is enough.
            }
            console.error(`Telegram notification failed: ${res.status}${description ? ` ${description}` : ""}`);
        }
    } catch (err) {
        // A network error can carry the request URL, which contains the token. Log the type only.
        console.error("Telegram notification failed:", err instanceof Error ? err.name : "unknown error");
    }
}
