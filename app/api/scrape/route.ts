import { NextResponse } from "next/server";
import { scrapeReformaInfo } from "@/lib/scraper";

// Cache the scraped content for 1 hour
let cachedContent: string | null = null;
let cacheTime = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function GET() {
  try {
    const now = Date.now();
    if (cachedContent && now - cacheTime < CACHE_DURATION) {
      return NextResponse.json({ content: cachedContent, cached: true });
    }

    const content = await scrapeReformaInfo();
    cachedContent = content;
    cacheTime = now;

    return NextResponse.json({ content, cached: false });
  } catch (error) {
    console.error("Error scraping reform info:", error);
    return NextResponse.json(
      { error: "Error al obtener información de la reforma" },
      { status: 500 }
    );
  }
}
