import Image from "next/image";
import { Mail } from "lucide-react";
import { Instagram } from "@/components/icons/instagram";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { generateMetadata } from "@/lib/og";
import { getBio } from "@/lib/strapi";

export const metadata = generateMetadata({
    title: "Kontakt",
    description: "Erfahre mehr über Nicolas Klein - Freiberuflicher Fotograf aus Saarbrücken. Spezialisiert auf Porträts, Events und kommerzielle Fotografie.",
    path: "/kontakt",
});

export default async function Kontakt() {
    const bio = await getBio();
    const paragraphs = bio?.description.split("\n");

    return (
        <main>
            <Header currentPage="kontakt" />
            <h1 className="page-title">Kontakt</h1>
            <section className="info contact">
                <div className="inquiry">
                    <div className="inquiry-bubble">
                        <h2>Was hast du vor?</h2>
                        <p>Schreib mir gern ein paar Zeilen zu deinem Shooting, zum Ort und zum Wunschtermin.</p>
                    </div>
                    <address>
                        <a href="mailto:hello@nicolasklein.photography?subject=Fotografie%20Anfrage">
                            <Mail aria-hidden="true" />
                            <span>Schreib mir eine E-Mail<small>hello@nicolasklein.photography</small></span>
                        </a>
                        <a href="https://www.instagram.com/hey.nicolasklein/" target="_blank" rel="noopener noreferrer">
                            <Instagram aria-hidden="true" />
                            <span>Melde dich auf Instagram<small>@hey.nicolasklein</small></span>
                        </a>
                    </address>
                </div>
                {bio && (
                    <div className="portrait">
                        <Image src={bio.profileImage} fill sizes="(max-width: 760px) 100vw, 40vw"
                            alt={bio.profileImageAlt} className="object-cover" loading="eager" />
                    </div>
                )}
                {paragraphs && (
                    <div className="biography">
                        <h2>Über mich</h2>
                        {paragraphs.map((text, i) => <p key={i}>{text}</p>)}
                    </div>
                )}
            </section>
            <Footer />
        </main>
    );
}
