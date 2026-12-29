import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { sendLeadToTelegram } from "@/lib/telegram";
import { leadSchema, toFieldErrors } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/contact
 * Validates a quote request and forwards it to Telegram (see lib/telegram.ts).
 * Works in demo mode when no bot credentials are configured.
 */
export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  const { allowed, retryAfterSec } = rateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Too many requests. Please try again in ${Math.ceil(retryAfterSec / 60)} min, or message us on Telegram.`,
      },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request." },
      { status: 400 },
    );
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted fields.",
        errors: toFieldErrors(parsed.error),
      },
      { status: 422 },
    );
  }

  // Honeypot was filled in: silently accept without sending anything.
  if (parsed.data.company && parsed.data.company.trim().length > 0) {
    return NextResponse.json({ ok: true, mocked: true });
  }

  const result = await sendLeadToTelegram(parsed.data);

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "We couldn’t send your request right now. Please try again, or message us on Telegram at @northworkshopcairo.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, mocked: result.mocked });
}
