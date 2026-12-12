import { canonical, tokens, type PhotoIndex } from "./photo-search";
import { getAllImagesWithMetadata, imageFrameId } from "./strapi";

// A broader search may include a specific subject, but not vice versa.
const related: Record<string, string[]> = {
    cabrio: ["auto"], hund: ["tier"], brautpaar: ["paar", "braut", "brautigam"],
    fussball: ["sport"], hallenfussball: ["fussball", "sport", "halle"], ski: ["sport"],
    goldenhour: ["abend", "warm", "sonne"], sonnenuntergang: ["abend", "sonne"],
    geburtstag: ["party", "event"], musikvideo: ["musik"],
    konzert: ["event", "musik"], party: ["event"], festival: ["event"],
    brautkleid: ["kleid"], sonnenbrille: ["brille"], flagge: ["regenbogen"],
};

// The static homepage and the compatibility API share the same catalog.
export async function buildPhotoIndex(): Promise<PhotoIndex> {
    const images = await getAllImagesWithMetadata();
    const frames = new Map<string, number>();
    const photos: PhotoIndex["photos"] = [];
    const words: Map<string, boolean>[] = [];

    for (const image of images) {
        const key = imageFrameId(image.url);
        const id = frames.get(key) ?? photos.length;
        const alt = image.embeddingDescription || image.alt;
        if (!frames.has(key)) {
            frames.set(key, id);
            photos.push({ id: image.id, src: image.url, category: image.category, alt });
            words.push(new Map());
        }

        // Keep tags and project associations from every copy of a frame.
        function indexText(text: string, direct: boolean) {
            for (const token of tokens(text)) {
                const term = canonical(token);
                if (direct || !words[id].has(term)) words[id].set(term, direct);
                if (Object.hasOwn(related, term)) {
                    for (const parent of related[term]) {
                        if (!words[id].has(parent)) words[id].set(parent, false);
                    }
                }
            }
        }

        const tags = image.tags?.join(" ") ?? "";
        indexText(alt, true);
        if (image.category === "story") {
            indexText(image.title + " " + tags, false);
        } else if (image.category === "portfolio") {
            indexText(image.title + " " + image.description, false);
        } else {
            indexText(image.category + " " + tags, true);
        }
    }

    const postings: PhotoIndex["postings"] = Object.create(null);
    words.forEach((terms, i) => {
        for (const [term, direct] of terms) {
            (postings[term] ??= []).push(direct ? i + 1 : -(i + 1));
        }
    });
    return { photos, postings: { ...postings } };
}
