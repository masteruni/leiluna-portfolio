import { Contact } from "@/components/Contact";
import { Dusk } from "@/components/Dusk";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Founders } from "@/components/Founders";
import { Hero } from "@/components/Hero";
import { Library } from "@/components/Library";
import { HorizonLoop } from "@/components/HorizonLoop";
import { Manifesto } from "@/components/Manifesto";
import { Nav } from "@/components/Nav";
import { Orbits } from "@/components/Orbits";
import { Phases } from "@/components/Phases";
import { RecentWork } from "@/components/RecentWork";
import { SelectedWork } from "@/components/SelectedWork";
import { MonthPlan } from "@/components/MonthPlan";
import { ShowreelPlayer } from "@/components/Showreel";
import { OrbitCheck } from "@/components/OrbitCheck";
import { Testimonials } from "@/components/Testimonials";
import { faqs } from "@/content/site";

// Lets search engines show the FAQ answers directly in results.
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Home() {
  return (
    <>
      <Nav start="over-night" />
      <main id="main">
        <Hero />
        <HorizonLoop />
        <Manifesto />
        {/* the proof first: a visitor sees real client results before anything about how the studio works */}
        <SelectedWork />
        {/* the people straight after the proof: "two founders, hands-on" is half the offer, so it comes early */}
        <Founders />
        <MonthPlan />
        <Orbits />
        <RecentWork />
        <Library />
        <Phases />
        <Testimonials />
        <Faq />
        <Dusk tuck />
        <Contact />
      </main>
      <ShowreelPlayer />
      <OrbitCheck />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Footer />
    </>
  );
}
