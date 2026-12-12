import Header from "@/components/header";
import Footer from "@/components/footer";
import { generateMetadata } from "@/lib/og";
import { getNicolasAge } from "@/lib/age";

export const metadata = generateMetadata({
    title: "Impressum",
    description: "Impressum und rechtliche Angaben von Nicolas Klein Photography, Saarbrücken.",
    path: "/impressum",
    noIndex: true,
});

export default function Impressum() {
    const age = getNicolasAge();
    
    return (
        <main className="legal min-h-screen overflow-x-clip">
            <Header />

            <section className="container mx-auto px-4 py-16">
                <div>
                    <h1 className="text-4xl md:text-6xl font-medium mb-8 tracking-tight">
                        Impressum
                    </h1>
                </div>

                <div>
                    <div className="max-w-2xl space-y-8">
                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Angaben gemäß § 5 TMG
                            </h2>
                            <div className="space-y-2 text-sm font-light">
                                <p>
                                    <strong className="font-medium">
                                        Nicolas Klein Photography
                                    </strong>
                                </p>
                                <p>Nicolas Klein</p>
                                <p>Heinrich-Köhl-Str. 41</p>
                                <p>66113 Saarbrücken</p>
                                <p>Deutschland</p>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Kontakt
                            </h2>
                            <div className="space-y-2 text-sm font-light">
                                <p>
                                    <strong className="font-medium">
                                        E-Mail:
                                    </strong>{" "}
                                    <a
                                        href="mailto:hello@nicolasklein.photography?subject=Fotografie%20Anfrage&body=Hallo%20Nicolas,%0A%0Aich%20würde%20gerne%20über%20deine%20Fotografie-Services%20sprechen.%0A%0AViele%20Grüße"
                                        className="underline hover:no-underline break-all"
                                    >
                                        hello@nicolasklein.photography
                                    </a>
                                </p>
                                <p>
                                    <strong className="font-medium">
                                        Telefon:
                                    </strong>{" "}
                                    +49 176 47694426
                                </p>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Berufsbezeichnung und berufsrechtliche
                                Regelungen
                            </h2>
                            <div className="space-y-2 text-sm font-light">
                                <p>
                                    <strong className="font-medium">
                                        Berufsbezeichnung:
                                    </strong>{" "}
                                    Fotograf
                                </p>
                                <p>
                                    <strong className="font-medium">
                                        Zuständige Kammer:
                                    </strong>{" "}
                                    Handwerkskammer des Saarlandes
                                </p>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Kleinunternehmerregelung
                            </h2>
                            <p className="text-sm font-light">
                                Gemäß § 19 UStG wird keine Umsatzsteuer
                                berechnet.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Redaktionell verantwortlich
                            </h2>
                            <p className="text-sm font-light">
                                Nicolas Klein, {age} Jahre (Anschrift wie oben)
                            </p>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                EU-Streitschlichtung
                            </h2>
                            <p className="text-sm font-light">
                                Die Europäische Kommission stellt eine Plattform
                                zur Online-Streitbeilegung (OS) bereit:{" "}
                                <a
                                    href="https://ec.europa.eu/consumers/odr/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline hover:no-underline break-all"
                                >
                                    https://ec.europa.eu/consumers/odr/
                                </a>
                                <br />
                                Unsere E-Mail-Adresse finden Sie oben im
                                Impressum.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Verbraucherstreitbeilegung/Universalschlichtungsstelle
                            </h2>
                            <p className="text-sm font-light">
                                Wir sind nicht bereit oder verpflichtet, an
                                Streitbeilegungsverfahren vor einer
                                Verbraucherschlichtungsstelle teilzunehmen.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Haftung für Inhalte
                            </h2>
                            <p className="text-sm font-light">
                                Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG
                                für eigene Inhalte auf diesen Seiten nach den
                                allgemeinen Gesetzen verantwortlich. Nach §§ 8
                                bis 10 TMG sind wir als Diensteanbieter jedoch
                                nicht unter der Verpflichtung, übermittelte oder
                                gespeicherte fremde Informationen zu überwachen
                                oder nach Umständen zu forschen, die auf eine
                                rechtswidrige Tätigkeit hinweisen.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold mb-4 tracking-tight">
                                Urheberrecht
                            </h2>
                            <p className="text-sm font-light">
                                Die durch die Seitenbetreiber erstellten Inhalte
                                und Werke auf diesen Seiten unterliegen dem
                                deutschen Urheberrecht. Die Vervielfältigung,
                                Bearbeitung, Verbreitung und jede Art der
                                Verwertung außerhalb der Grenzen des
                                Urheberrechtes bedürfen der schriftlichen
                                Zustimmung des jeweiligen Autors bzw.
                                Erstellers. Downloads und Kopien dieser Seite
                                sind nur für den privaten, nicht kommerziellen
                                Gebrauch gestattet.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
