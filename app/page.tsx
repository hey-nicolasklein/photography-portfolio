import { buildPhotoIndex } from "@/lib/photo-index";
import { getGalleryItems, getPortfolioItems, imageFrameId } from "@/lib/strapi";
import HomeClient from "./home-client";

const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://nicolasklein.photography",
    name: "Nicolas Klein Photography",
    alternateName: "Nicolas Klein Fotografie",
    description:
        "Professioneller Fotograf in Saarbrücken. Spezialisiert auf Porträts, Events und Follow-Around Fotografie.",
    url: "https://nicolasklein.photography",
    telephone: "+49-176-47694426",
    email: "hello@nicolasklein.photography",
    address: {
        "@type": "PostalAddress",
        streetAddress: "Heinrich-Köhl-Str. 41",
        addressLocality: "Saarbrücken",
        postalCode: "66113",
        addressCountry: "DE",
    },
    geo: {
        "@type": "GeoCoordinates",
        latitude: "49.2401",
        longitude: "6.9969",
    },
    areaServed: {
        "@type": "State",
        name: "Saarland",
    },
    serviceType: [
        "Portrait Fotografie",
        "Event Fotografie",
        "Hochzeitsfotografie",
        "Follow Around Fotografie",
    ],
    priceRange: "ab 250 €",
    sameAs: ["https://www.instagram.com/hey.nicolasklein/"],
    founder: {
        "@type": "Person",
        name: "Nicolas Klein",
    },
};

// Lead with a mix of light, subjects and colour. Unlisted frames follow in content order.
const selection = [83, 135, 89, 23, 88, 138, 113, 100, 125, 133, 91, 31, 84, 111, 143, 27, 86, 156, 145, 117, 119, 36, 98, 107];
const portfolioCategories: Record<number, string> = {
    36: "sports", 16: "portrait", 23: "sports", 38: "sports",
    25: "events", 27: "portrait", 29: "sports", 31: "portrait",
    32: "portrait", 33: "sports", 34: "events", 41: "portrait",
};

export default async function Home() {
    const [gallery, portfolio, searchIndex] = await Promise.all([
        getGalleryItems(), getPortfolioItems(), buildPhotoIndex(),
    ]);
    const order = new Map(selection.map((id, index) => [id, index]));
    const frames = new Set<string>();
    const galleryItems = [
        ...gallery.map(({ id, src, alt, category, embeddingDescription }) => ({
            id, src, category, alt: embeddingDescription || alt,
        })),
        ...portfolio.map(({ id, image, category, alt }) => ({
            id, src: image, category: portfolioCategories[id] || "events", alt: alt || category,
        })),
    ].filter(({ src }) => {
        const frame = imageFrameId(src);
        if (frames.has(frame)) return false;
        frames.add(frame);
        return true;
    }).sort((a, b) => (order.get(a.id) ?? selection.length) - (order.get(b.id) ?? selection.length));

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData),
                }}
            />
            <HomeClient searchIndex={searchIndex} galleryItems={galleryItems} />
        </>
    );
}
