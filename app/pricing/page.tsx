import Package from "./package";
import { ArrowUpRight, Check } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { generateMetadata } from "@/lib/og";
import { getStories } from "@/lib/strapi";

export const metadata = generateMetadata({
    title: "Preise",
    description: "Transparente Preise für professionelle Fotografie in Saarbrücken. Portrait- und Event-Fotografie zu fairen Konditionen.",
    path: "/pricing",
});

const services = [
    {
        title: "Porträt", story: 36, images: [130, 131, 132, 133], price: "250 €", unit: "pro Shooting",
        description: "Für Einzelpersonen, Paare oder kleine Gruppen",
        duration: "Bis zu 4 Stunden Shooting",
        days: 30,
        rights: "Nutzungsrechte für persönliche Zwecke",
    },
    {
        title: "Event", story: 40, images: [154, 155, 150, 153, 136], price: "500 €", unit: "pro Tag",
        description: "Für Hochzeiten, Partys, Firmenfeiern und besondere Anlässe",
        duration: "Bis zu 8 Stunden Begleitung",
        days: 90,
        rights: "Erweiterte Nutzungsrechte",
        extra: "Vorbesprechung und Locationbesichtigung",
    },
];

function Inquiry({ label }: { label: string }) {
    return <a href={`mailto:hello@nicolasklein.photography?subject=${encodeURIComponent(label)}`}>
        {label} <ArrowUpRight aria-hidden="true" size={18} />
    </a>;
}

export default async function Pricing() {
    const stories = await getStories();
    return (
        <main>
            <Header currentPage="pricing" />
            <h1 className="page-title">Preise</h1>
            <section className="info pricing">
                <div className="packages">
                    {services.map(service => {
                        const photos = stories.find(story => story.id === service.story)?.images;
                        const examples = service.images.flatMap(id => {
                            const photo = photos?.find(p => p.id === id);
                            return photo ? [{ src: photo.url, alt: photo.alt || service.title }] : [];
                        });
                        const included = [
                            service.extra,
                            "Alle bearbeiteten Bilder in hoher Auflösung",
                            `Online-Galerie für ${service.days} Tage`,
                            service.rights,
                        ];
                        return (
                            <Package key={service.title} title={service.title} price={service.price}
                                duration={service.duration} unit={service.unit}
                                examples={examples}>
                                <p>{service.description}</p>
                                <ul>
                                    {included.map(item => item && (
                                        <li key={item}><Check aria-hidden="true" size={17} />{item}</li>
                                    ))}
                                </ul>
                                <Inquiry label={`${service.title} anfragen`} />
                            </Package>
                        );
                    })}
                </div>
                <article className="custom-project">
                    <h2>Individuelle Projekte</h2>
                    <p>Für Business, Fashion, Lifestyle oder Architektur plane ich mit dir vom kurzen Shooting bis zum mehrtägigen Projekt. Die Beratung ist kostenlos.</p>
                    <Inquiry label="Individuelles Angebot anfragen" />
                </article>
            </section>
            <Footer />
        </main>
    );
}
