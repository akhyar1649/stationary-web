import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
export const runtime = "nodejs";
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^demo-[0-9a-f-]+\.webp$/.test(file)) return new NextResponse("Not found", { status: 404 });
  try {
    const bytes = await readFile(".runtime/uploads/" + file);
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
