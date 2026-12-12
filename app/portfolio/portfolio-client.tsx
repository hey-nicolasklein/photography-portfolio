
import Header from "@/components/header";
import Footer from "@/components/footer";
import StoryCard from "@/components/story-card";
import BackToTop from "@/components/back-to-top";
import type { Story } from "@/types";

export default function PortfolioClient({ stories }: { stories: Story[] }) {
    return (
        <main>
            <Header currentPage="portfolio" />
            <h1 className="sr-only">Projekte</h1>
            {stories.map(story => <StoryCard key={story.documentId} story={story} />)}
            {!stories.length && <p className="py-24 text-center">Noch keine Projekte verfügbar</p>}
            <Footer />
            <BackToTop />
        </main>
    );
}
