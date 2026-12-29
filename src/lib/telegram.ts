import type { LeadInput } from "@/lib/validation";

export type TelegramResult = {
  ok: boolean;
  /** true when no bot credentials are configured and the lead was logged instead */
  mocked: boolean;
  error?: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Formats a quote request as a tidy Telegram message (HTML parse mode).
 * Kept in one place so the bot message stays easy to tweak.
 */
export function formatLeadMessage(lead: LeadInput): string {
  const lines = [
    "🪵 <b>New quote request — North Workshop</b>",
    "",
    `<b>Name:</b> ${escapeHtml(lead.name)}`,
    `<b>Contact:</b> ${escapeHtml(lead.contact)}`,
    `<b>Project:</b> ${escapeHtml(lead.projectType)}`,
    `<b>Budget:</b> ${escapeHtml(lead.budget || "Not sure yet")}`,
    "",
    "<b>Message:</b>",
    escapeHtml(lead.message),
    "",
    `<i>Sent from northworkshop site · ${new Date().toLocaleString("en-GB", {
      timeZone: "Africa/Cairo",
      dateStyle: "medium",
      timeStyle: "short",
    })} (Cairo)</i>`,
  ];
  return lines.join("\n");
}

function hasRealCredentials(token?: string, chatId?: string) {
  if (!token || !chatId) return false;
  const t = token.trim();
  const c = chatId.trim();
  if (!t || !c) return false;
  // Values from .env.example are placeholders, not real credentials.
  if (t.includes("your_bot_token") || c.includes("your_chat_id")) return false;
  return true;
}

/**
 * Sends a lead to a Telegram chat / group / channel through the Bot API.
 *
 * Configuration (see .env.example):
 *   TELEGRAM_BOT_TOKEN — token from @BotFather
 *   TELEGRAM_CHAT_ID   — your personal chat id, or a group/channel id (-100…)
 *
 * If the variables are missing, the lead is logged to the server console
 * ("demo mode") and the call still succeeds, so the form works out of the box.
 */
export async function sendLeadToTelegram(
  lead: LeadInput,
): Promise<TelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!hasRealCredentials(token, chatId)) {
    console.info(
      "\n[telegram:demo] Bot credentials are not configured — lead logged instead of sent.\n" +
        formatLeadMessage(lead).replace(/<[^>]+>/g, "") +
        "\n",
    );
    return { ok: true, mocked: true };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token!.trim()}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId!.trim(),
          text: formatLeadMessage(lead),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        cache: "no-store",
      },
    );

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      console.error("[telegram] sendMessage failed:", data?.description ?? res.status);
      return {
        ok: false,
        mocked: false,
        error: data?.description ?? `Telegram responded with ${res.status}`,
      };
    }

    return { ok: true, mocked: false };
  } catch (error) {
    console.error("[telegram] network error:", error);
    return { ok: false, mocked: false, error: "Network error" };
  }
}
