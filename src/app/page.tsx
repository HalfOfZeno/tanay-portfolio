import { Nav } from "@/components/Nav";
import { Hero } from "@/components/hero/Hero";
import { Research } from "@/components/research/Research";
import { CvBand, Education, Experience, Footer, Methods, Projects } from "@/components/sections";
import { Contact } from "@/components/Contact";
import { Grain } from "@/components/Grain";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Reveals } from "@/components/Reveals";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Grain />
      <Nav />
      <main>
        <Hero />
        <Research />
        <Projects />
        <Methods />
        <Experience />
        <Education />
        <CvBand />
        <Contact />
      </main>
      <Footer />
      <Reveals />
    </>
  );
}
