import { HeroSection } from "@/ui/hero";
import { About } from "@/ui/about";
import { StackSection } from "@/ui/stack";
import { Footer } from "@/widgets/footer";
import { SiteProvider } from "@/shared/Site";
import { Expedition } from "@/widgets/expedition/Expedition";
import { Console } from "@/widgets/console/Console";

export const revalidate = 86400;

export default function Portfolio() {
  return (
    <SiteProvider>
      <Expedition />
      <main>
        <HeroSection />
        <About />
        <StackSection />
      </main>
      <Footer />
      <Console />
    </SiteProvider>
  );
}
