"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import LightboxPortal from "./lightbox-portal";
import type { Story } from "@/types";

export default function StoryCard({ story }: { story: Story }) {
    const strip = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState<number | null>(null);
    const photos = story.images.map(({ url, alt }, i) => ({
        src: url,
        alt: alt && !/\.jpe?g$/i.test(alt) ? alt : `${story.title}, Bild ${i + 1}`,
    }));

    function browse(direction: number) {
        const el = strip.current!;
        const end = el.scrollWidth - el.clientWidth;
        let left = el.scrollLeft + direction * el.clientWidth * .85;
        if (direction > 0 && el.scrollLeft >= end - 1) left = 0;
        if (direction < 0 && el.scrollLeft <= 1) left = end;
        el.scrollTo({ left });
    }

    return (
        <article className="project">
            <div className="project-copy">
                <div>
                    <h2>{story.title}</h2>
                    <p>{story.description}</p>
                </div>
                {story.companyLogo && <Image src={story.companyLogo.url} width={90} height={54} alt={story.companyLogo.alt} />}
                <div className="project-controls">
                    {story.createdAt && <span>{new Date(story.createdAt).toLocaleDateString("de-DE", {
                        month: "long", year: "numeric", timeZone: "Europe/Berlin",
                    })}</span>}
                    {!!photos.length && <button onClick={() => setIndex(0)}>{photos.length} Bilder</button>}
                    <button aria-label="Zurück" onClick={() => browse(-1)}><ArrowLeft size={20} /></button>
                    <button aria-label="Weiter" onClick={() => browse(1)}><ArrowRight size={20} /></button>
                </div>
            </div>
            <div ref={strip} className="project-strip scrollbar-hide">
                {story.images.map(({ id, width, height }, i) => (
                    <button key={id} className="frame" style={{ aspectRatio: width / height }} onClick={() => setIndex(i)}>
                        <Image src={photos[i].src} alt={photos[i].alt} fill sizes="(max-width: 700px) 80vw, 40vw" />
                    </button>
                ))}
            </div>
            <LightboxPortal images={photos} initialIndex={index ?? 0} isOpen={index !== null} onClose={() => setIndex(null)} />
        </article>
    );
}
