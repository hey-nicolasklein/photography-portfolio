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
    const stage = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState(initialIndex);
    const count = images.length;
    const move = (delta: number) => setIndex(i => (i + delta + count) % count);
    const offsets = count > 1 ? [-1, 0, 1] : [0];

    useLayoutEffect(() => {
        const node = dialog.current!;
        node.showModal();
        node.focus({ preventScroll: true });
        return () => node.close();
    }, []);

    useLayoutEffect(() => {
        const node = dialog.current!;
        const strip = stage.current!;
        let start: Touch | null = null;
        let startedAt = 0;
        let dragging = false;
        let animation: Animation | undefined;

        function reset() {
            start = null;
            dragging = false;
            strip.style.removeProperty("transform");
            delete strip.dataset.sliding;
            animation?.cancel();
        }

        function begin(event: TouchEvent) {
            reset();
            if (event.touches.length !== 1 || (window.visualViewport?.scale ?? 1) > 1) return;
            start = event.touches[0];
            startedAt = event.timeStamp;
            // Safari decides whether to navigate at the start of an edge gesture.
            if (event.cancelable && (start.clientX < 24 || start.clientX > innerWidth - 24)
                && !(event.target as Element).closest("button")) {
                event.preventDefault();
            }
        }

        function drag(event: TouchEvent) {
            if (!start || event.touches.length !== 1) return;
            const dx = event.touches[0].clientX - start.clientX;
            const dy = event.touches[0].clientY - start.clientY;
            if (!dragging) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
                if (Math.abs(dy) > Math.abs(dx)) return reset();
                dragging = true;
                strip.dataset.sliding = "";
            }
            if (event.cancelable) event.preventDefault();
            if (count > 1) strip.style.transform = `translateX(${dx}px)`;
        }

        function finish(event: TouchEvent) {
            if (!start || !dragging || count < 2) return reset();
            if (event.cancelable) event.preventDefault();
            const dx = event.changedTouches[0].clientX - start.clientX;
            const speed = Math.abs(dx) / Math.max(1, event.timeStamp - startedAt);
            const width = strip.clientWidth;
            const advance = Math.abs(dx) > Math.min(80, width * .2) || (Math.abs(dx) > 24 && speed > .45);
            const delta = advance ? -Math.sign(dx) : 0;
            start = null;
            dragging = false;
            strip.style.removeProperty("transform");
            if (delta) setIndex(i => (i + delta + count) % count);
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return reset();
            // The new current image starts where its neighbor was under the finger.
            animation = strip.animate([
                { transform: `translateX(${dx + delta * width}px)` },
                { transform: "translateX(0)" },
            ], { duration: 230, easing: "cubic-bezier(.2,.8,.2,1)" });
            animation.onfinish = () => { delete strip.dataset.sliding; };
        }

        node.addEventListener("touchstart", begin, { passive: false });
        node.addEventListener("touchmove", drag, { passive: false });
        node.addEventListener("touchend", finish, { passive: false });
        node.addEventListener("touchcancel", reset);
        return () => {
            reset();
            node.removeEventListener("touchstart", begin);
            node.removeEventListener("touchmove", drag);
            node.removeEventListener("touchend", finish);
            node.removeEventListener("touchcancel", reset);
        };
    }, [count]);

    return (
        <dialog ref={dialog} className="viewer" aria-label="Bildansicht" onCancel={onClose}
            onKeyDown={e => {
                if (e.key === "ArrowRight") move(1);
                if (e.key === "ArrowLeft") move(-1);
            }}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <button aria-label="Schließen" className="viewer-close" onClick={onClose}><X /></button>
            <div ref={stage} className="viewer-stage" onClick={e => {
                const { left, width } = e.currentTarget.getBoundingClientRect();
                move(e.clientX - left < width / 2 ? -1 : 1);
            }}>
                {offsets.map(offset => {
                    const image = images[(index + offset + count) % count];
                    return <Image key={count === 2 ? offset : image.src} src={image.src} alt={image.alt}
                        data-offset={offset} aria-hidden={offset !== 0} fill sizes="(max-width: 700px) 100vw, 78vw"
                        loading="eager" fetchPriority={offset === 0 ? "high" : "low"}
                        draggable={false} />;
                })}
            </div>
            {count > 1 && <>
                <button aria-label="Vorheriges Bild" className="viewer-prev" onClick={() => move(-1)}><ArrowLeft /></button>
                <span aria-live="polite">{index + 1} / {count}</span>
                <button aria-label="Nächstes Bild" className="viewer-next" onClick={() => move(1)}><ArrowRight /></button>
            </>}
        </dialog>
    );
}
