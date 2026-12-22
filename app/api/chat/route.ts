import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

interface CatalogCache {
  text: string;
  expiresAt: number;
}

interface GeminiPart {
  text?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
    status?: string;
  };
}

const CATALOG_TTL_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 12_000;
const MAX_HISTORY_MESSAGES = 8;
const MAX_MESSAGE_CHARS = 600;

let catalogCache: CatalogCache = { text: "", expiresAt: 0 };

async function getCompactCatalog(): Promise<string> {
  const now = Date.now();
  if (catalogCache.text && catalogCache.expiresAt > now) {
    return catalogCache.text;
  }

  try {
    await dbConnect();
    const products = await Product.find({
      isActive: { $ne: false },
      isDeleted: { $ne: true },
    })
      .select("name price category slug stock")
      .limit(40)
      .lean();

    const lines = products.map((p: any) => {
      const price = Number.isFinite(Number(p.price)) ? `$${Number(p.price).toFixed(2)}` : "";
      const category = p.category ? ` | ${p.category}` : "";
      const slug = p.slug ? ` | /productos/${p.slug}` : "";
      const stockLabel = Number(p.stock) === 0 ? " (agotado)" : "";
      return `- ${p.name} (${price}${category})${slug}${stockLabel}`;
    });

    const summary =
      lines.length > 0
        ? lines.join("\n")
        : "Catálogo no disponible temporalmente; ofrece ayuda general y deriva a WhatsApp.";

    catalogCache = {
      text: summary,
      expiresAt: now + CATALOG_TTL_MS,
    };
    return summary;
  } catch (error) {
    console.error("[Chat API] Error cargando catálogo:", error);
    return "Catálogo no disponible temporalmente; ofrece ayuda general y deriva a WhatsApp.";
  }
}

function sanitizeMessages(raw: unknown): IncomingMessage[] {
  if (!Array.isArray(raw)) return [];

  const cleaned: IncomingMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if (role !== "user" && role !== "assistant") continue;
    if (typeof text !== "string") continue;
    const trimmed = text.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!trimmed) continue;
    cleaned.push({ role, text: trimmed });
  }

  const recent = cleaned.slice(-MAX_HISTORY_MESSAGES);
  // Gemini espera que el historial comience con un turno "user"
  const firstUserIdx = recent.findIndex((m) => m.role === "user");
  if (firstUserIdx === -1) return [];
  return recent.slice(firstUserIdx);
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "El chatbot aún no tiene configurada la variable GEMINI_API_KEY en el servidor. Mientras tanto, escríbenos por WhatsApp.",
      },
      { status: 503 }
    );
  }

  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const messages = sanitizeMessages(body?.messages);
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Escribe un mensaje para continuar." }, { status: 400 });
  }

  const catalog = await getCompactCatalog();
  const systemInstruction = [
    "Eres el asistente de ventas y concierge floral de Flowers For You LLC (6705 Fairway Dr, Houston, TX 77087; WhatsApp +1 657-698-8586).",
    "Responde SIEMPRE de forma breve, amable y clara (máximo 3-4 frases) en el mismo idioma del cliente (español o inglés).",
    "Usa únicamente los productos y precios reales del catálogo inferior; NO inventes precios ni productos.",
    "Cuando recomiendes un arreglo, incluye su ruta exacta (ejemplo: /productos/slug-del-producto) para que el cliente pueda abrirlo.",
    "Si piden cotización personalizada, entregas urgentes o seguimiento de orden, invítalos a escribir por WhatsApp +1 657-698-8586.",
    "Catálogo disponible:",
    catalog,
  ].join("\n");

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const candidateModels = Array.from(
    new Set(
      [
        configuredModel,
        "gemini-flash-lite-latest",
        "gemini-2.5-flash-lite",
        "gemini-flash-latest",
      ].filter((m): m is string => Boolean(m))
    )
  );

  let lastStatus = 502;
  let lastError = "No se pudo conectar con el servicio de IA. Intenta de nuevo en unos segundos.";

  for (const model of candidateModels) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            maxOutputTokens: 350,
            temperature: 0.6,
          },
        }),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => ({}))) as GeminiResponse;

      if (!res.ok) {
        lastStatus = res.status;
        lastError = data?.error?.message || `Error del proveedor (${res.status}).`;
        console.warn(`[Chat API] Modelo ${model} respondió ${res.status}: ${lastError}`);

        // Solo probar otro modelo ante indisponibilidad, cuota o modelo no encontrado
        if (res.status === 404 || res.status === 429 || res.status === 500 || res.status === 503) {
          continue;
        }
        break;
      }

      const reply = (data?.candidates?.[0]?.content?.parts || [])
        .map((part) => part.text || "")
        .join("")
        .trim();

      if (!reply) {
        lastError = "No recibí respuesta del asistente. Intenta reformular tu pregunta.";
        continue;
      }

      return NextResponse.json({ reply, model });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error de red";
      console.warn(`[Chat API] Falló ${model}:`, message);
      lastError =
        err instanceof Error && err.name === "AbortError"
          ? "El asistente tardó demasiado en responder. Intenta de nuevo."
          : "Error de conexión con el servicio de IA.";
      continue;
    } finally {
      clearTimeout(timeout);
    }
  }

  return NextResponse.json(
    { error: lastError },
    { status: lastStatus === 429 ? 429 : lastStatus === 401 || lastStatus === 403 ? 502 : 503 }
  );
}
