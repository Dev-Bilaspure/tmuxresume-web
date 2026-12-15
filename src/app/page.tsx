import { Compare } from "@/components/compare/Compare";
import { Footer } from "@/components/footer/Footer";
import { Hero } from "@/components/hero/Hero";
import { Install } from "@/components/install/Install";
import { Journey } from "@/components/journey/Journey";
import { StatusBar } from "@/components/status-bar/StatusBar";
import { author } from "@/lib/author";
import { repoUrl, starCount } from "@/lib/github";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "tmuxresume",
  description:
    "Save and restore tmux sessions across reboots, including your Claude Code, Codex and OpenCode conversations.",
  url: "https://tmuxresume.vercel.app",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "macOS, Linux",
  license: "https://opensource.org/licenses/MIT",
  downloadUrl: `${repoUrl}/releases`,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: {
    "@type": "Person",
    name: author.name,
    url: author.profiles[0].href,
    sameAs: author.profiles.map((p) => p.href),
  },
};

export default async function Home() {
  const stars = await starCount();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <main>
        <Journey>
          <Hero stars={stars} />
        </Journey>
        <Install />
        <Compare />
      </main>
      <Footer />
      <StatusBar stars={stars} />
    </>
  );
}
