"use client";

import { flushSync } from "react-dom";
import { SearchDraft } from "@/components/search-handoff";
import { useContext, useMemo, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Grid2x2, Grid3x3, Search, Shuffle, X } from "lucide-react";
import Header, { Sun } from "@/components/header";
import Footer from "@/components/footer";
import BackToTop from "@/components/back-to-top";
import LightboxPortal from "@/components/lightbox-portal";
import { searchPhotos, type PhotoIndex } from "@/lib/photo-search";
import type { GalleryItem } from "@/types";

const filters: Record<string, string[]> = {
    Alle: [],
    Porträts: ["portrait", "holidays"],
    Events: ["events", "event", "party", "concert"],
    Hochzeiten: ["wedding"],
    Sport: ["sports"],
};

type Photo = Pick<GalleryItem, "src" | "alt" | "category">;

function shuffled(photos: Photo[]) {
    const copy = [...photos];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

const examples = ["Goldene Stunde", "Schwarzweiß", "Hochzeit im Garten", "Fußball", "Rote Ballons"];

export default function HomeClient({ galleryItems, searchIndex }: {
    galleryItems: Photo[];
    searchIndex: PhotoIndex;
}) {
    const [photos, setPhotos] = useState(galleryItems);
    const [filter, setFilter] = useState("Alle");
    const [dense, setDense] = useState(false);
    const [search, setSearch] = useState(false);
    const [query, setQuery] = useState("");
    const draftRef = useContext(SearchDraft);
    const input = useRef<HTMLInputElement>(null);
    const [index, setIndex] = useState<number | null>(null);
    const term = query.trim().length >= 2 ? query.trim() : "";
    const grid = useRef<HTMLDivElement>(null);
    const anchor = useRef<Element | null>(null);
    const previous = useRef({ photos, filter, dense });

    useLayoutEffect(() => {
        if (filter !== "Porträts" || index !== null) return;
        const mobile = matchMedia("(max-width: 900px)");
        const clearPortrait = () => { if (mobile.matches) setFilter("Alle"); };
        clearPortrait();
        mobile.addEventListener("change", clearPortrait);
        return () => mobile.removeEventListener("change", clearPortrait);
    }, [filter, index]);

    useLayoutEffect(() => {
        if (new URLSearchParams(location.search).get("search") !== "1") return;
        scrollToStart();
        setSearch(true);
        if (draftRef) setQuery(draftRef.current);
    }, [draftRef]);

    function openSearch() {
        scrollToStart();
        flushSync(() => setSearch(true));
        input.current?.focus({ preventScroll: true });
    }

    function changeDensity(compact: boolean) {
        if (dense === compact || !grid.current) return;
        if (window.scrollY > 0) {
            // Keep the print nearest the centre of the viewport in sight.
            const middle = window.innerHeight / 2;
            anchor.current = Array.from(grid.current.children).find(child => {
                const rect = child.getBoundingClientRect();
                return rect.bottom > middle && rect.top < middle;
            }) ?? null;
        }
        setDense(compact);
    }

    useLayoutEffect(() => {
        const last = previous.current;
        previous.current = { photos, filter, dense };
        if (last.photos === photos && last.filter === filter && last.dense === dense) return;
        if (anchor.current) {
            const rect = anchor.current.getBoundingClientRect();
            window.scrollBy({ top: rect.top + (rect.height - window.innerHeight) / 2, behavior: "instant" });
            anchor.current = null;
            return;
        }
        if (!grid.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        // Commit the new order immediately so even a rapid tap opens the right frame.
        const firstFrames = Array.from(grid.current.children).slice(0, dense ? 12 : 8);
        const animations = firstFrames.map((frame, i) => frame.animate(
            [{ opacity: .65, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
            { duration: 200, delay: i * 12, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" },
        ));
        return () => animations.forEach(animation => animation.cancel());
    }, [photos, filter, dense]);

    function scrollToStart() {
        window.scrollTo({ top: 0, behavior: "instant" });
    }

    function reset() {
        if (draftRef) draftRef.current = "";
        const url = new URL(location.href);
        if (url.searchParams.has("search")) {
            url.searchParams.delete("search");
            history.replaceState(null, "", url);
        }
        scrollToStart();
        setSearch(false);
        setQuery("");
        setFilter("Alle");
        setPhotos(galleryItems);
    }

    const visible = useMemo(() => term
        ? searchPhotos(searchIndex, term)
        : photos.filter(photo => filter === "Alle" || filters[filter].includes(photo.category)),
        [term, searchIndex, photos, filter]);

    return (
        <main>
            <Header currentPage="home" onLogoClick={reset} onSearch={openSearch}>
                <div className="gallery-tools">
                    {search ? (
                        <div className="photo-search">
                            <Search size={19} />
                            <input ref={input} autoFocus autoComplete="off" maxLength={100} aria-label="Bilder suchen" placeholder="Motiv, Licht oder Projekt …"
                                value={query} onChange={e => { scrollToStart(); setQuery(e.target.value); }}
                                onKeyDown={e => { if (e.key === "Escape") reset(); }} />
                            <span role="status">{term && <>{visible.length}<span className="sr-only"> Treffer</span></>}</span>
                            <button onClick={reset} aria-label="Suche schließen"><X size={20} /></button>
                        </div>
                    ) : (
                        <>
                            <div className="filters" aria-label="Kategorien" role="group">
                                {Object.keys(filters).map(label => (
                                    <button key={label} data-category={label} aria-pressed={filter === label} onClick={() => { scrollToStart(); setFilter(label); }}>
                                        {label}{filter === label && <sup>{visible.length}</sup>}
                                    </button>
                                ))}
                            </div>
                            <div className="gallery-actions discovery">
                                <button aria-label="Bilder suchen" title="Bilder suchen" onClick={openSearch}><Search /></button>
                                <button className="shuffle" aria-label="Neu mischen" title="Neu mischen" onClick={() => { scrollToStart(); setPhotos(shuffled(photos)); }}><Shuffle /></button>
                            </div>
                            <div className="gallery-actions density">
                                <button aria-label="Große Bilder" title="Große Bilder" aria-pressed={!dense} onClick={() => changeDensity(false)}><Grid2x2 /></button>
                                <button aria-label="Kleine Bilder" title="Kleine Bilder" aria-pressed={dense} onClick={() => changeDensity(true)}><Grid3x3 /></button>
                            </div>
                        </>
                    )}
                </div>
            </Header>
            <h1 className="sr-only">Nicolas Klein · Fotografie aus Saarbrücken</h1>
            <section className="gallery" aria-label="Fotogalerie">
                {search && (!term || !visible.length) && (
                    <div className="search-hints">
                        {term && <p>Keine passenden Bilder. Probiere einen anderen Begriff.</p>}
                        <div>
                            {examples.map(example => (
                                <button key={example} onClick={() => {
                                    setQuery(example);
                                    input.current?.focus();
                                }}>{example}</button>
                            ))}
                        </div>
                        {term && <button className="mt-4 underline underline-offset-4" onClick={reset}>Alle Bilder zeigen</button>}
                    </div>
                )}
                <div ref={grid} className="photo-grid" data-dense={dense}>
                    {visible.map((photo, i) => (
                        <button className="frame" key={photo.src} onClick={() => setIndex(i)}>
                            <Image src={photo.src} alt={photo.alt} fill
                                loading={i < 4 ? "eager" : "lazy"}
                                sizes={dense ? "(max-width: 700px) 33vw, 19vw" : "(max-width: 700px) 50vw, 32vw"} />
                        </button>
                    ))}
                </div>
                <LightboxPortal images={visible} isOpen={index !== null} initialIndex={index ?? 0} onClose={() => setIndex(null)} />
            </section>
            <section className="gallery-end">
                <Sun />
                <h2>Du möchtest auch solche Bilder?</h2>
                <p>Hier erfährst du, was ein Porträtshooting oder eine Eventreportage kostet und welche Leistungen dabei sind.</p>
                <Link href="/pricing">
                    Pakete und Preise ansehen <ArrowRight aria-hidden="true" size={19} />
                </Link>
            </section>
            <Footer />
            <BackToTop />
        </main>
    );
}
