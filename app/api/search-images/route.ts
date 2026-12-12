import { buildPhotoIndex } from "@/lib/photo-index";
import { searchPhotos } from "@/lib/photo-search";

const index = buildPhotoIndex();

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const query = params.get("query")?.trim();
    const page = Math.max(1, Number.parseInt(params.get("page") ?? "", 10) || 1);
    const limit = Math.max(1, Number.parseInt(params.get("limit") ?? "", 10) || 12);
    const catalog = await index;
    const results = query ? searchPhotos(catalog, query) : catalog.photos;
    return Response.json(results.slice((page - 1) * limit, page * limit));
}
