import { Suspense } from "react";
import { SiteNav } from "@/components/landing/site-nav";
import { NavBar } from "@/components/landing/nav-bar";
import { Hero } from "@/components/landing/hero";
import { Benefits } from "@/components/landing/benefits";
import { Tagline } from "@/components/landing/tagline";
import { HowItWorks } from "@/components/landing/how-it-works";
import { CoursesSection, CoursesSkeleton } from "@/components/landing/courses-section";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <>
      <Suspense fallback={<NavBar signedIn={false} />}>
        <SiteNav />
      </Suspense>
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Benefits />
        <Tagline />
        <HowItWorks />
        <Suspense fallback={<CoursesSkeleton />}>
          <CoursesSection />
        </Suspense>
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}