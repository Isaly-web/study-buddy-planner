import { useEffect } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  BookOpenCheck,
  BookOpenText,
  CalendarCheck,
  Headphones,
  Share2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/analytics";
import { APP_NAME, SUPPORT_MAILTO } from "@/lib/app-config";
import { takeRedirect } from "@/lib/auth-text";
import { OG_IMAGE, PUBLIC_PAGES, SITE_URL, jsonLd, publicPageHead } from "@/lib/public-pages";

export const Route = createFileRoute("/")({
  head: () => ({
    ...publicPageHead("/"),
    scripts: [
      jsonLd({
        "@type": "SoftwareApplication",
        name: APP_NAME,
        url: SITE_URL,
        description: PUBLIC_PAGES["/"].description,
        image: OG_IMAGE,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        inLanguage: "sv",
        publisher: { "@type": "Organization", name: "Isaly AB" },
      }),
    ],
  }),
  component: Landing,
});

// Only what the app really does (Isaly App Foundation, "Public pages and discoverability").
const FEATURES = [
  {
    icon: CalendarCheck,
    title: "En plan för varje dag",
    body: "Skriv vad provet handlar om och när det är. AI delar upp det i områden och uppgifter fram till provdagen.",
  },
  {
    icon: Sparkles,
    title: "Öva på E-, C- och A-nivå",
    body: "Svara med egna ord. Blir det fel får du en ledtråd i stället för facit, och kan prova igen.",
  },
  {
    icon: Headphones,
    title: "Läs, lyssna eller se exempel",
    body: "Fastnar du får du området förklarat som text, uppläst ljud eller exempel.",
  },
  {
    icon: BookOpenText,
    title: "Glosor från text, bild eller PDF",
    body: "Läs in ordlistan, granska orden och öva bara på dem du hade fel på.",
  },
  {
    icon: Share2,
    title: "Dela med en vuxen",
    body: "En länk visar planen och hur långt du har kommit. Ingen inloggning behövs.",
  },
];

function Landing() {
  const router = useRouter();

  // Signed in (or just back from Google or a confirmation email): straight on to the app.
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) router.history.replace(takeRedirect());
      else track("landing_view");
    });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <BookOpenCheck className="h-6 w-6 text-primary" aria-hidden="true" />
          {APP_NAME}
        </div>
        <nav className="flex items-center gap-1" aria-label="Meny">
          <Button asChild variant="ghost">
            <Link to="/help">Hjälp</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/auth">Logga in</Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <div className="max-w-2xl">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Vet vad du ska plugga, varje dag.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Studieplan är för dig som har prov på gång och vill komma igång i tid. Berätta vad
            provet handlar om, så får du en plan dag för dag och övningar till varje uppgift.
          </p>
          <div className="mt-8">
            <Button asChild size="lg">
              <Link to="/auth" search={{ mode: "signup" }}>
                Skapa konto
              </Link>
            </Button>
            <p className="mt-3 text-sm text-muted-foreground">
              Kostnadsfritt under betaperioden. Från 13 år.
            </p>
          </div>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex gap-3">
              <f.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">{f.title}</h2>
                <p className="mt-1 text-muted-foreground">{f.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-14 border-t pt-8">
          <h2 className="text-lg font-semibold">Bra att veta</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Planer, övningar och rättning skapas av AI. De är vägledning och ersätter inte din
            lärare. Läs mer i <TextLink to="/help">hjälpen</TextLink>,{" "}
            <TextLink to="/privacy">integritetspolicyn</TextLink> och{" "}
            <TextLink to="/terms">villkoren</TextLink>, eller{" "}
            <a href={SUPPORT_MAILTO} className="font-medium text-primary hover:underline">
              kontakta support
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}

function TextLink({ to, children }: { to: "/help" | "/privacy" | "/terms"; children: string }) {
  return (
    <Link to={to} className="font-medium text-primary hover:underline">
      {children}
    </Link>
  );
}
