"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";

export default function Package({ title, price, unit, duration, examples, children }: {
    title: string;
    price: string;
    unit: string;
    duration: string;
    examples: { src: string; alt: string }[];
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(0);
    const id = useId();
    const photo = examples.map(({ src, alt }, index) => (
        <Image key={src} src={src} alt={alt} fill aria-hidden={selected !== index}
            sizes="(max-width: 760px) 94vw, (max-width: 1240px) 46vw, 560px" />
    ));
    const toggle = useRef<HTMLButtonElement>(null);

    return (
        <article className="package" data-open={open} onKeyDown={event => {
            if (open && event.key === "Escape") {
                setOpen(false);
                toggle.current?.focus();
            }
        }}>
            <div className="package-cover">{photo}</div>
            {examples.length > 1 && (
                <button className="package-next" disabled={open} aria-hidden={open}
                    onClick={() => setSelected(index => (index + 1) % examples.length)}>
                    Weiterblättern <ArrowRight size={17} aria-hidden="true" />
                </button>
            )}
            <div className="package-sheet">
                <h2>
                    <button ref={toggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
                        <span>{title}</span>
                        <span className="package-toggle">
                            {open ? "Schließen" : "Details"} <Plus aria-hidden="true" />
                        </span>
                    </button>
                </h2>
                <div className="package-rate">
                    <span>{duration}<br />Bearbeitete Bildserie inklusive</span>
                    <span>ab <strong>{price}</strong> {unit}</span>
                </div>
            </div>
            <div className="package-pocket" id={id} inert={!open}>
                <div className="package-details">
                    <h3>Im Paket enthalten</h3>
                    {children}
                </div>
            </div>
        </article>
    );
}
