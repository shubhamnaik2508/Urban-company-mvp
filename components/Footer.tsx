import Link from "next/link";
export default function Footer() {
  return (
    <footer className="footer">
      <p>Independent student prototype for a product-management programme. Not an Urban Company product, and not affiliated with or endorsed by Urban Company.</p>
      <nav aria-label="About this prototype">
        <Link href="/">Home Check</Link>
        <Link href="/evidence">Why this exists</Link>
        <Link href="/eval">How the AI was tested</Link>
        <Link href="/concept">Next: check-in concept</Link>
        <a href="https://urbancompany-discovery-engine.vercel.app/" target="_blank" rel="noreferrer noopener">Discovery engine</a>
      </nav>
    </footer>
  );
}
