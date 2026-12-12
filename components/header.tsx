"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import ShareModal from "./share-modal";
import { Instagram } from "./icons/instagram";

const links = [
    ["home", "/", "Galerie"],
    ["portfolio", "/portfolio", "Projekte"],
    ["pricing", "/pricing", "Preise"],
    ["kontakt", "/kontakt", "Kontakt"],
] as const;

interface HeaderProps {
    currentPage?: typeof links[number][0];
    children?: React.ReactNode;
    onLogoClick?: () => void;
}

export function Sun() {
    return (
        <svg className="sun" viewBox="0 0 44 30" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                {Array.from({ length: 15 }, (_, i) => (
                    <path key={i} d={i % 2 ? "M22 5v5" : "M22 1v9"}
                        transform={`rotate(${(i - 7) * 12} 22 22)`} />
                ))}
            </g>
            <path fill="currentColor" d="M12 22a10 10 0 0 1 20 0Z" />
            <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" d="M3 22h38M10 26h24M18 29h8" />
        </svg>
    );
}

export default function Header({ currentPage, onLogoClick, children }: HeaderProps) {
    const [open, setOpen] = useState(false);
    const header = useRef<HTMLElement>(null);

    useEffect(() => {
        const node = header.current!;
        let last = 0;
        function update() {
            const y = Math.max(0, window.scrollY);
            // Ignore small changes of direction from trackpads and touch momentum.
            if (y > 12 && Math.abs(y - last) < 14) return;
            node.toggleAttribute("data-floating", y > 12);
            node.toggleAttribute("data-browsing", y > 150 && y > last);
            last = y;
        }
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);

    return (
        <header ref={header} className="masthead" data-open={open} onKeyDown={e => {
            if (e.key === "Escape") setOpen(false);
        }} onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}>
            <div className="identity">
                <Link href="/" className="wordmark" onClick={() => {
                    setOpen(false);
                    onLogoClick?.();
                }}>
                    <Sun />
                    Nicolas Klein
                </Link>
                <button className="menu-toggle" aria-label="Menü" aria-expanded={open}
                    aria-controls="navigation" onClick={() => setOpen(!open)}>
                    {open ? <X /> : <Menu />}
                </button>
                <div className="navigation" id="navigation">
                    <nav aria-label="Hauptnavigation">
                        {links.map(([key, href, label]) => (
                            <Link key={key} href={href} aria-current={currentPage === key ? "page" : undefined}
                                onClick={() => {
                                    setOpen(false);
                                    if (key === "home") onLogoClick?.();
                                }}>{label}</Link>
                        ))}
                    </nav>
                    <div className="header-actions">
                        <a href="https://www.instagram.com/hey.nicolasklein/" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                            <Instagram size={18} />
                        </a>
                        <ShareModal />
                    </div>
                </div>
            </div>
            {children}
        </header>
    );
}
