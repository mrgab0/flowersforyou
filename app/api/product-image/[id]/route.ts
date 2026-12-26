import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return new Response("Invalid product ID", { status: 400 });
  }

  const url = new URL(request.url);
  const index = Math.max(0, Number.parseInt(url.searchParams.get("i") || "0", 10) || 0);

  try {
    await dbConnect();
    const product = (await Product.findById(id)
      .select("images")
      .lean()) as unknown as { images?: string[] } | null;

    const image = product?.images?.[index] || product?.images?.[0];
    if (!image) {
      return new Response("Image not found", { status: 404 });
    }

    if (/^https?:\/\//i.test(image) || image.startsWith("/")) {
      return Response.redirect(new URL(image, url.origin), 302);
    }

    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(image);
    if (!match) {
      return new Response("Unsupported image format", { status: 415 });
    }

    const contentType = match[1];
    const buffer = Buffer.from(match[2], "base64");

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Failed to load image", { status: 500 });
  }
}
