import { Compare } from "@/components/compare/Compare";
import { Footer } from "@/components/footer/Footer";
import { Hero } from "@/components/hero/Hero";
import { Install } from "@/components/install/Install";
import { Journey } from "@/components/journey/Journey";
import { StatusBar } from "@/components/status-bar/StatusBar";
import { starCount } from "@/lib/github";

export default async function Home() {
  const stars = await starCount();
  return (
    <>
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
