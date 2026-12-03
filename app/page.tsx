import Link from "next/link";
import HomeCheckApp from "@/components/HomeCheckApp";
import Footer from "@/components/Footer";
import ScrollStory from "@/components/ScrollStory";
import Hero from "@/components/Hero";
import { HOUSEHOLDS } from "@/lib/demo";
import { CATEGORIES } from "@/lib/kb";

export default function Page() {
  return (
    <div className="shell">
      <ScrollStory />
      <Hero />
      <div className="wrap" id="app">
        <main className="app"><HomeCheckApp households={HOUSEHOLDS} categories={CATEGORIES.map((c) => ({ id: c.id, label: c.label }))} /></main>
        <aside className="side" aria-label="About Home Check">
          <div className="panel">
            <span className="eyebrow">Concept feature · independent prototype</span>
            <h2>Home Check: for the next need after a good first job</h2>
            <p>After a first home job that went fine, a new customer&apos;s next need is usually a different kind of job. When they can&apos;t tell what exactly it needs, whether Urban Company handles that job, or who would come and whether they&apos;d be any good, they call the local person they already know, before ever opening the app.</p>
            <div className="stack" style={{ gap: 6 }}><h3>What it uses</h3><ul><li>What the customer types</li><li>Their last booking (demo data here, or what they enter)</li><li>Cited public facts: manufacturer and safety guidance, and Urban Company&apos;s own public pages</li></ul></div>
            <div className="stack" style={{ gap: 6 }}><h3>What it never does</h3><ul><li>Book, reschedule or contact anyone</li><li>Change an account or show prices and offers</li><li>Suggest a service without a reason the customer gave</li></ul></div>
            <p>&ldquo;Nothing to book&rdquo; is a correct answer, and it is tested. <Link href="/eval">See how the AI was tested</Link> · <Link href="/evidence">See the evidence</Link></p>
          </div>
        </aside>
      </div>
      <Footer />
    </div>
  );
}
