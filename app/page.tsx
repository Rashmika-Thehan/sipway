import { SiteNav } from "@/components/landing/site-nav";
import { Hero } from "@/components/landing/hero";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
      </main>
    </>
  );
}