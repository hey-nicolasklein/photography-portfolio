"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Share2, X } from "lucide-react";

const StyledQrCode = dynamic(() => import("./styled-qr-code"), { ssr: false });

export default function ShareModal() {
    const dialog = useRef<HTMLDialogElement>(null);
    const [url, setUrl] = useState("");
    const [feedback, setFeedback] = useState("");

    function open() {
        setUrl(window.location.origin);
        setFeedback("");
        dialog.current?.showModal();
    }

    useEffect(() => {
        if (new URLSearchParams(location.search).get("qr") !== "1") return;
        const frame = requestAnimationFrame(open);
        return () => cancelAnimationFrame(frame);
    }, []);

    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setFeedback("Link kopiert");
        } catch {
            setFeedback(url);
        }
    }

    return (
        <>
            <button aria-label="Teilen" onClick={open}><Share2 size={20} /></button>
            <dialog ref={dialog} className="share" aria-label="Website teilen"
                onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
                <div className="p-8 text-center">
                    <button className="absolute right-2 top-2 p-3" aria-label="Schließen" onClick={() => dialog.current?.close()}><X size={20} /></button>
                    <h2 className="mb-6 text-xl font-bold">Website teilen</h2>
                    <div className="share-code">{url && <StyledQrCode value={url} size={248} />}</div>
                    <div className="mt-6 flex flex-wrap justify-center gap-5 text-sm underline underline-offset-4">
                        <button onClick={copy}>Link kopieren</button>
                        <a href="https://www.instagram.com/hey.nicolasklein/" target="_blank" rel="noopener noreferrer">Instagram öffnen</a>
                        {url && typeof navigator.share === "function" &&
                            <button onClick={() => navigator.share({ title: "Nicolas Klein Photography", url }).catch(() => {})}>Teilen</button>}
                    </div>
                    <p className="mt-3 text-sm break-all" role="status">{feedback}</p>
                </div>
            </dialog>
        </>
    );
}
