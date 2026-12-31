import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, Todo, type LegalSection } from "@/components/legal/LegalPage";
import { APP_NAME, SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/app-config";
import { publicPageHead } from "@/lib/public-pages";

// Content reflects what the repository actually does. Anything Isaly must decide or confirm is
// marked with <Todo>. Do not remove a TODO without a legal/business decision behind the
// replacement text. List only subprocessors the code actually uses.

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => publicPageHead("/privacy"),
});

const sections: LegalSection[] = [
  {
    id: "personuppgiftsansvarig",
    heading: "Personuppgiftsansvarig",
    body: (
      <>
        <p>
          Personuppgiftsansvarig är Isaly AB, organisationsnummer 559472-5763, Grimmeredsvägen 45,
          426&nbsp;69 Västra Frölunda.
        </p>
        <p>
          Kontakt i integritetsfrågor: <a href={SUPPORT_MAILTO}>{SUPPORT_EMAIL}</a> eller per post
          till Isaly AB, Grimmeredsvägen 45, 426&nbsp;69 Västra Frölunda.
        </p>
      </>
    ),
  },
  {
    id: "uppgifter",
    heading: "Vilka uppgifter vi behandlar",
    body: (
      <ul>
        <li>
          Konto: e-postadress, visningsnamn och inloggningsuppgifter (lösenord lagras hashat av
          Supabase Auth).
        </li>
        <li>
          Studieplaner: ämne, provdatum, beskrivning, dagliga uppgifter och det material du anger
          för att skapa planen.
        </li>
        <li>
          Övningar och glosor: de du skapar eller får skapade, dina svar och dina resultat. Text
          eller PDF som du laddar upp för att skapa glosor behandlas för att läsa ut texten.
        </li>
        <li>
          Delningslänk: om du delar en studieplan kan alla som har länken se den utan att logga in.
        </li>
        <li>
          AI-användning: vilken AI-funktion du använt, när, vilken modell som svarade, antal tokens
          och om anropet lyckades. Uppgifterna innehåller varken din text eller AI:ns svar.
        </li>
        <li>
          Användningsstatistik: vilka sidor och funktioner som används, till exempel att en
          studieplan har skapats, tillsammans med ditt konto-id när du är inloggad och ett
          tillfälligt sessions-id.
        </li>
        <li>
          Feedback du skickar via feedbackknappen, tillsammans med din e-postadress och eventuell
          skärmbild.
        </li>
      </ul>
    ),
  },
  {
    id: "andamal",
    heading: "Ändamål och rättslig grund",
    body: (
      <>
        <p>
          Vi behandlar uppgifterna för att tillhandahålla tjänsten (studieplaner, övningar, glosor
          och uppläst ljud) och för att felsöka och förbättra den.{" "}
          <Todo>RÄTTSLIG GRUND PER ÄNDAMÅL – BEKRÄFTA</Todo>
        </p>
        <p>
          Tjänsten riktar sig till personer som pluggar. Åldersgränsen är 13 år, vilket är den
          svenska gränsen för barns eget samtycke till informationssamhällets tjänster. Vi skapar
          inte konton åt personer under 13 år, och om vi får veta att ett konto tillhör någon under
          13 år raderar vi det. Kontakta oss om du tror att ett barn under 13 år har skapat ett
          konto.
        </p>
      </>
    ),
  },
  {
    id: "underbitraden",
    heading: "Underbiträden",
    body: (
      <ul>
        <li>
          Supabase (databas, inloggning och lagring av skärmbilder i feedback), EU-region
          (Stockholm).
        </li>
        <li>
          Vercel (drift och leverans av webbappen). Serverfunktionerna körs i Stockholm.{" "}
          <Todo>BEKRÄFTA ÖVERFÖRINGSMEKANISM FÖR VERCEL</Todo>
        </li>
        <li>
          Anthropic (Claude): det du anger och ditt underlag skickas dit för att skapa studieplaner,
          övningar, rättning och glosor.
        </li>
        <li>OpenAI: text skickas dit för att skapa uppläst ljud (lektionsuppläsning).</li>
        <li>
          Isaly Feedback Hub och Isaly Analytics (mottagning av feedback du skickar och av
          användningsstatistik).
        </li>
        <li>
          Överföring utanför EU/EES:{" "}
          <Todo>
            BESKRIV VAR AI-LEVERANTÖRERNA BEHANDLAR UPPGIFTERNA OCH VILKET SKYDD SOM GÄLLER
          </Todo>
        </li>
      </ul>
    ),
  },
  {
    id: "lagring",
    heading: "Hur länge uppgifterna sparas",
    body: (
      <p>
        Uppgifterna sparas så länge du har ett konto. Skärmdumpar som bifogas feedback tas bort
        automatiskt efter 12 månader.{" "}
        <Todo>
          JURIST: BEKRÄFTA 12 MÅNADER; RETENTIONSTIDER FÖR STUDIEPLANER, SVAR, LOGGAR OCH FEEDBACK
        </Todo>
      </p>
    ),
  },
  {
    id: "rattigheter",
    heading: "Dina rättigheter",
    body: (
      <p>
        Du har rätt till tillgång, rättelse och, i den mån lagen tillåter, radering, begränsning och
        dataportabilitet. Kontakta <a href={SUPPORT_MAILTO}>{SUPPORT_EMAIL}</a>. Vi svarar utan
        onödigt dröjsmål och senast inom en månad.
      </p>
    ),
  },
  {
    id: "radering",
    heading: "Radera ditt konto",
    body: (
      <p>
        Under <Link to="/account">Konto</Link> kan du själv radera alla dina uppgifter i {APP_NAME}:
        mål, ämnen, uppgifter, övningar, glosor, statistik, AI-användning och bifogade skärmdumpar.
        Det går direkt och kan inte ångras, och delade länkar slutar fungera. Ditt Isaly-konto delas
        med andra Isaly-appar, så en app får inte radera själva kontot; inloggningen finns kvar
        efter att du raderat uppgifterna här, tills du ber oss ta bort den i alla appar. Mejlar du{" "}
        <a href={SUPPORT_MAILTO}>{SUPPORT_EMAIL}</a> i stället raderar vi appens uppgifter inom 30
        dagar. Vill du att hela ditt Isaly-konto tas bort i alla appar, skriv det i mejlet; vi
        raderar då kontot och uppgifterna i samtliga appar inom 30 dagar.{" "}
        <Todo>
          JURIST: bekräfta fristen, hur länge uppgifter får finnas kvar i säkerhetskopior, och hur
          Feedback Hub (separat tjänst) hanteras
        </Todo>
      </p>
    ),
  },
  {
    id: "andringar",
    heading: "Ändringar",
    body: (
      <p>
        Vi kan uppdatera den här policyn. Datumet högst upp visar när den senast ändrades. Se även
        våra <Link to="/terms">användarvillkor</Link>.
      </p>
    ),
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Integritetspolicy"
      lastUpdated="2026-12-31"
      intro={<p>Den här policyn beskriver hur {APP_NAME} behandlar personuppgifter.</p>}
      sections={sections}
    />
  );
}
