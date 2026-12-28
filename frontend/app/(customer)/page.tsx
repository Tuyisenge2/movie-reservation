import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingStage } from "@/components/landing-stage";
import { NowShowing } from "@/components/now-showing";
import { SplitText } from "@/components/split-text";
import { buttonVariants } from "@/components/ui/button";

const STEPS = [
  { title: "Choose a film", text: "See what is playing and when. Every showtime is listed by day." },
  { title: "Pick your seat", text: "Open the room, see which seats are free, and check the view before you decide." },
  { title: "Get your ticket", text: "Pay securely and your seats are confirmed. No account needed." },
];

export default function HomePage() {
  return (
    <main>
      <LandingStage>
        <section className="mx-auto flex h-svh max-w-7xl flex-col justify-end px-4 pb-16 pt-24 sm:px-6 md:justify-center md:pb-0">
          <h1 className="max-w-3xl text-balance text-[clamp(3.25rem,8vw,7rem)] font-black leading-[0.88] tracking-[-0.06em]"><SplitText text="Take the good seat." /></h1>
          <p className="rise mt-6 max-w-md text-lg leading-8 text-ink/80" style={{ "--i": 6 } as React.CSSProperties}>Pick a film, see the room, and reserve the exact seats you want.</p>
          <div className="rise mt-8" style={{ "--i": 8 } as React.CSSProperties}><Link href="/movies" className={buttonVariants({ size: "lg" })}>See what’s on <ArrowRight className="size-4" /></Link></div>
        </section>
        <ol>
          {STEPS.map((step) => (
            <li key={step.title} className="mx-auto flex h-svh max-w-7xl flex-col justify-end px-4 pb-20 sm:px-6 md:justify-center md:pb-0">
              <h2 className="max-w-xl text-5xl font-black leading-[0.95] tracking-[-0.05em] lg:text-7xl">{step.title}</h2>
              <p className="mt-5 max-w-sm text-lg leading-8 text-ink/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </LandingStage>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6" aria-labelledby="now-showing">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="now-showing" className="text-4xl font-black tracking-[-0.04em] sm:text-6xl">Now showing</h2>
          <Link href="/movies" className="inline-flex items-center gap-2 py-2 font-semibold hover:text-accent">All films <ArrowRight className="size-4" /></Link>
        </div>
        <NowShowing />
      </section>

      <section className="border-t border-ink/12 px-4 py-28 text-center sm:px-6">
        <h2 className="mx-auto max-w-4xl text-balance text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-7xl">The lights are going down.</h2>
        <Link href="/movies" className={`${buttonVariants({ size: "lg" })} mt-9`}>Find your seat <ArrowRight className="size-4" /></Link>
      </section>
    </main>
  );
}
