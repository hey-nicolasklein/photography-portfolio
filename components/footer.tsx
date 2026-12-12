import Link from "next/link";

export default function Footer() {
    return (
        <footer className="site-footer">
            <span>© {new Date().getFullYear()} Nicolas Klein Photography</span>
            <Link href="/kontakt">Kontakt</Link>
            <Link href="/impressum">Impressum</Link>
            <a href="https://www.instagram.com/hey.nicolasklein/" target="_blank" rel="noopener noreferrer">Instagram</a>
        </footer>
    );
}
