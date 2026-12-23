import { NextResponse } from "next/server";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const { isAdmin, configured } = await getAuthenticatedUser();
    if (configured && !isAdmin) {
      return NextResponse.json(
        { error: "Admin access required to upload product images." },
        { status: 403 }
      );
    }

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json(
        {
          error:
            "Supabase Storage is not configured yet. Add Supabase keys in .env.local, or paste any image URL directly.",
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    const ext = MIME_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, or GIF images are allowed." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const filePath = `catalog/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;
    const bytes = await file.arrayBuffer();

    const { error: uploadErr } = await admin.storage
      .from("product-images")
      .upload(filePath, bytes, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadErr) {
      console.error("Upload storage error:", uploadErr);
      return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
    }

    const {
      data: { publicUrl },
    } = admin.storage.from("product-images").getPublicUrl(filePath);

    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
