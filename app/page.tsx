import { Suspense } from "react";
import { SiteNav } from "@/components/landing/site-nav";
import { NavBar } from "@/components/landing/nav-bar";
import { Hero } from "@/components/landing/hero";
import { Benefits } from "@/components/landing/benefits";
import { Tagline } from "@/components/landing/tagline";
import { HowItWorks } from "@/components/landing/how-it-works";
import { CoursesSection, CoursesSkeleton } from "@/components/landing/courses-section";

export default function Home() {
  return (
    <>
      {/* Shows the signed out bar instantly, then swaps in the real one once the session is read. */}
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
      </main>
    </>
  );
}