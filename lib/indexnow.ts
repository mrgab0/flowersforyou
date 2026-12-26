import { SITE_URL } from "@/lib/seo-utils";

export const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY || "8f4e2a9c7d1b6e3f5a0c8d2e4b7f9a1c";

/**
 * Notifica a IndexNow (Bing, Yandex, Seznam, Naver y Yep) cuando cambia el catálogo.
 * Nunca lanza excepciones para no bloquear operaciones de admin.
 */
export async function notifyIndexNow(pathsOrUrls: string[]): Promise<boolean> {
  if (!pathsOrUrls.length) return false;

  const urlList = Array.from(
    new Set(
      pathsOrUrls
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) =>
          /^https?:\/\//i.test(item)
            ? item
            : `${SITE_URL}${item.startsWith("/") ? "" : "/"}${item}`
        )
    )
  ).slice(0, 10000);

  if (urlList.length === 0) return false;

  try {
    const host = new URL(SITE_URL).host;
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(4000),
    });

    return response.ok || response.status === 202;
  } catch (error) {
    console.warn("IndexNow ping failed:", error);
    return false;
  }
}
