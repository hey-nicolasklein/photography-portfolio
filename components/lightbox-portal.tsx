"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

interface LightboxProps {
    images: { src: string; alt: string }[];
    initialIndex: number;
    isOpen: boolean;
    onClose: () => void;
}

export default function LightboxPortal(props: LightboxProps) {
    return props.isOpen && props.images.length ? <Viewer {...props} /> : null;
}

function Viewer({ images, initialIndex, onClose }: LightboxProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const touch = useRef<React.Touch | null>(null);
    const [index, setIndex] = useState(initialIndex);
    const count = images.length;
    const move = (delta: number) => setIndex(i => (i + delta + count) % count);
    const neighbors = new Set([index, (index + 1) % count, (index + count - 1) % count]);

    useLayoutEffect(() => {
        const node = dialog.current!;
        node.showModal();
        return () => node.close();
    }, []);

    return (
        <dialog ref={dialog} className="viewer" aria-label="Bildansicht" onCancel={onClose}
            onKeyDown={e => {
                if (e.key === "ArrowRight") move(1);
                if (e.key === "ArrowLeft") move(-1);
            }}
            onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
            onTouchEnd={e => {
                if (!touch.current) return;
                const dx = e.changedTouches[0].clientX - touch.current.clientX;
                const dy = e.changedTouches[0].clientY - touch.current.clientY;
                touch.current = null;
                if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
            }}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <button aria-label="Schließen" className="viewer-close" onClick={onClose}><X /></button>
            <div className="viewer-stage" onClick={e => {
                const { left, width } = e.currentTarget.getBoundingClientRect();
                move(e.clientX - left < width / 2 ? -1 : 1);
            }}>
                {[...neighbors].map(i => (
                    <Image key={images[i].src} src={images[i].src} alt={images[i].alt}
                        aria-hidden={i !== index} fill sizes="(max-width: 700px) 100vw, 78vw"
                        loading="eager" fetchPriority={i === index ? "high" : "low"}
                        draggable={false} />
                ))}
            </div>
            {count > 1 && <>
                <button aria-label="Vorheriges Bild" className="viewer-prev" onClick={() => move(-1)}><ArrowLeft /></button>
                <span aria-live="polite">{index + 1} / {count}</span>
                <button aria-label="Nächstes Bild" className="viewer-next" onClick={() => move(1)}><ArrowRight /></button>
            </>}
        </dialog>
    );
}
