import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { DOCSTAGE_YOUTUBE_IDS } from "@/lib/docstage-videos";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ moduloId: string; aulaId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new NextResponse(null, { status: 401 });
  }

  const { moduloId, aulaId } = await params;
  const youtubeId = DOCSTAGE_YOUTUBE_IDS[moduloId]?.[Number(aulaId)];
  if (!youtubeId) {
    return new NextResponse(null, { status: 404 });
  }

  // ?hd=1: versão grande (vitrine); sem o parâmetro, a miniatura leve de sempre
  const tamanhos = req.nextUrl.searchParams.get("hd") ? ["maxresdefault", "sddefault", "hqdefault"] : ["mqdefault"];
  let res: Response | null = null;
  for (const t of tamanhos) {
    const r = await fetch(`https://img.youtube.com/vi/${youtubeId}/${t}.jpg`);
    if (r.ok) { res = r; break; }
  }
  if (!res) {
    return new NextResponse(null, { status: 404 });
  }

  const buffer = await res.arrayBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
