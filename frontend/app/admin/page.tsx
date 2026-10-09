import Link from "next/link";
import { ArrowRight, Clapperboard, Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageIntro } from "@/components/page-intro";

export default function AdminPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Admin / Control room"
        title="Keep the programme moving."
        description="Manage the films and showtimes that customers see, then inspect every room before the screening starts."
      />
      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-8 sm:grid-cols-2 sm:px-6">
        <Link href="/admin/movies" className="group">
          <Card className="h-full transition-colors group-hover:border-black">
            <CardHeader>
              <Clapperboard className="size-6 text-[var(--accent)]" />
              <CardTitle className="mt-4">Manage movies</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between text-sm text-black/60">
              Add, edit, or remove films from the programme.
              <ArrowRight className="size-5 text-black transition-transform group-hover:translate-x-1" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/showtimes" className="group">
          <Card className="h-full transition-colors group-hover:border-black">
            <CardHeader>
              <Clock3 className="size-6 text-[var(--accent)]" />
              <CardTitle className="mt-4">Manage showtimes</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between text-sm text-black/60">
              Schedule screenings and inspect room capacity.
              <ArrowRight className="size-5 text-black transition-transform group-hover:translate-x-1" />
            </CardContent>
          </Card>
        </Link>
      </section>
    </main>
  );
}
