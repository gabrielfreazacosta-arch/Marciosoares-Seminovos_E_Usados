import { About } from "@/components/sections/about";
import { ContactCta } from "@/components/sections/contact-cta";
import { Faq } from "@/components/sections/faq";
import { FeaturedVehicles } from "@/components/sections/featured-vehicles";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Shortcuts } from "@/components/sections/shortcuts";
import { WhyUs } from "@/components/sections/why-us";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Shortcuts />
      <FeaturedVehicles />
      <WhyUs />
      <HowItWorks />
      <About />
      <Faq />
      <ContactCta />
    </>
  );
}