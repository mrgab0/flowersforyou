import dbConnect from "@/lib/db";
import { EmailMessage } from "@/lib/models/EmailMessage";

export const dynamic = "force-dynamic";

/**
 * Webhook para correos entrantes (Resend Inbound u otro proveedor compatible).
 * Si defines RESEND_INBOUND_SECRET en Vercel, valida el header x-webhook-secret.
 */
export async function POST(request: Request) {
  const expectedSecret = process.env.RESEND_INBOUND_SECRET?.trim();
  if (expectedSecret) {
    const provided = request.headers.get("x-webhook-secret")?.trim();
    if (provided !== expectedSecret) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const data =
      payload.data && typeof payload.data === "object"
        ? (payload.data as Record<string, unknown>)
        : payload;

    const from = String(data.from || "").trim();
    const rawTo = data.to;
    const to = Array.isArray(rawTo)
      ? rawTo.map((v) => String(v).trim()).filter(Boolean)
      : rawTo
        ? [String(rawTo).trim()]
        : [];
    const subject = String(data.subject || "(Sin asunto)").trim();
    const bodyText = String(data.text || "").trim();
    const bodyHtml = String(data.html || "").trim() || `<pre>${bodyText}</pre>`;

    if (!from || to.length === 0) {
      return Response.json({ error: "Missing from/to" }, { status: 400 });
    }

    await dbConnect();
    const created = await EmailMessage.create({
      direction: "inbound",
      type: "inbound",
      from,
      to,
      replyTo: String(data.reply_to || from),
      subject,
      bodyText,
      bodyHtml,
      status: "received",
      isRead: false,
      isDeleted: false,
    });

    return Response.json({ ok: true, id: created._id.toString() }, { status: 201 });
  } catch (error) {
    console.error("Inbound email webhook error:", error);
    return Response.json({ error: "Failed to store inbound email" }, { status: 500 });
  }
}
