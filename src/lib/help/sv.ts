import { AI_MONTHLY_QUOTA } from "@/lib/ai-plan";
import type { HelpCategory } from "./content";

const Q = AI_MONTHLY_QUOTA.beta;

export const HELP_SV: HelpCategory[] = [
  {
    id: "kom-igang",
    title: "Kom igång",
    sections: [
      {
        id: "sa-funkar-det",
        title: "Så fungerar Studieplan",
        summary: "Från provdatum till en plan för varje dag, i tre steg.",
        tags: ["start", "översikt", "börja", "nybörjare"],
        blocks: [
          {
            type: "p",
            text: "Studieplan hjälper dig att veta vad du ska plugga idag. Du berättar vad provet handlar om och när det är, och appen delar upp innehållet i områden och uppgifter fram till provdagen.",
          },
          {
            type: "ol",
            items: [
              "Välj Lägg till på startsidan och välj Prov, Läxa eller Ordförråd.",
              "Gör dagens uppgifter. De visas under Dagens uppgifter på startsidan.",
              "Bocka av det du är klar med. Då ser du hur långt du har kommit.",
            ],
          },
          {
            type: "ul",
            items: [
              "Prov: en plan dag för dag som AI skapar, med övningar till varje uppgift.",
              "Läxa: en uppgift med ett slutdatum. Appen lägger in studiepass fram till dess, utan AI.",
              "Ordförråd: en egen glosbok som du övar när du vill.",
            ],
          },
          {
            type: "faq",
            items: [
              {
                q: "Vad kostar Studieplan?",
                a: "Tjänsten är kostnadsfri under betaperioden.",
              },
              {
                q: "Hur gammal måste jag vara?",
                a: "Du måste vara minst 13 år för att skapa ett konto.",
              },
            ],
          },
        ],
      },
      {
        id: "installera-appen",
        title: "Installera appen på mobilen eller datorn",
        summary: "Lägg Studieplan på hemskärmen så öppnas den som en vanlig app.",
        tags: ["installera", "hemskärm", "iphone", "android", "mobil", "offline", "uppdatering"],
        blocks: [
          {
            type: "p",
            text: "Studieplan finns inte i App Store eller Google Play. Du installerar den direkt från webbläsaren.",
          },
          { type: "h", text: "iPhone och iPad" },
          {
            type: "ol",
            items: [
              "Öppna Studieplan i Safari.",
              "Tryck på Dela.",
              "Välj ”Lägg till på hemskärmen”.",
            ],
          },
          { type: "h", text: "Android" },
          {
            type: "ol",
            items: [
              "Öppna Studieplan i Chrome.",
              "Öppna webbläsarens meny.",
              "Välj ”Installera app” eller ”Lägg till på startskärmen”.",
            ],
          },
          { type: "h", text: "Dator" },
          {
            type: "p",
            text: "I Chrome och Edge finns en installationsknapp i adressfältet när appen går att installera.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Internet behövs",
            text: "Appen behöver internet för att visa och spara din plan. Utan uppkoppling visas en sida som säger att du är offline.",
          },
          {
            type: "p",
            text: "När det finns en ny version visas ett meddelande med knappen Uppdatera. Du väljer själv när du uppdaterar.",
          },
        ],
      },
    ],
  },
  {
    id: "planera",
    title: "Planera",
    sections: [
      {
        id: "prov",
        title: "Skapa en studieplan inför ett prov",
        summary: "Skriv vad provet handlar om så får du uppgifter fördelade fram till provdagen.",
        tags: ["prov", "studieplan", "områden", "datum", "ta bort"],
        blocks: [
          {
            type: "ol",
            items: [
              "Välj Lägg till och sedan Prov.",
              "Fyll i ämne och provdatum. Årskurs är valfritt men hjälper AI att träffa rätt nivå.",
              "Skriv vad provet handlar om: kapitel, områden och det läraren har sagt.",
              "Välj Skapa studieplan.",
            ],
          },
          {
            type: "callout",
            tone: "tip",
            text: "Ju mer du skriver om provet, desto bättre blir planen. Provdatumet måste vara tidigast i morgon.",
          },
          {
            type: "p",
            text: "På provets sida ser du planen dag för dag eller per område. Uppgifter från tidigare dagar som du inte har bockat av märks Missad.",
          },
          {
            type: "p",
            text: "Du tar bort ett prov med papperskorgen på provets kort på startsidan. Då försvinner även uppgifterna, och en delad länk slutar fungera.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Kontrollera planen",
            text: "Planen är ett AI-förslag. Jämför med det läraren har sagt, så att inget viktigt saknas.",
          },
        ],
      },
      {
        id: "laxor",
        title: "Lägg till en läxa",
        summary: "En enkel uppgift med slutdatum och några studiepass på vägen.",
        tags: ["läxa", "uppgift", "slutdatum", "studiepass"],
        blocks: [
          {
            type: "ol",
            items: [
              "Välj Lägg till och sedan Läxa.",
              "Fyll i ämne, när läxan ska vara klar och vad du ska göra.",
              "Välj Lägg till läxa.",
            ],
          },
          {
            type: "p",
            text: "Appen lägger in studiepass fram till slutdatumet. En läxa använder inte AI och har därför inga övningar, områden eller glosor.",
          },
        ],
      },
      {
        id: "planvyn",
        title: "Se vad du ska plugga och när",
        summary: "Planvyn samlar uppgifter från alla dina prov och läxor.",
        tags: ["plan", "vecka", "idag", "kommande", "kalender"],
        blocks: [
          {
            type: "ul",
            items: [
              "Idag: det du ska göra idag.",
              "Denna vecka: resten av veckan, dag för dag.",
              "Kommande: allt som ligger längre fram.",
            ],
          },
          {
            type: "p",
            text: "Bocka av en uppgift när den är klar. Du kan ta bort bocken igen om du råkade trycka fel.",
          },
        ],
      },
      {
        id: "dela",
        title: "Dela planen med en vuxen",
        summary: "En länk visar planen utan inloggning. Den som har länken kan inte ändra något.",
        tags: ["dela", "länk", "förälder", "vårdnadshavare", "lärare"],
        blocks: [
          {
            type: "ol",
            items: [
              "Öppna provet.",
              "Välj Dela med vårdnadshavare.",
              "Kopiera länken och skicka den själv, till exempel i ett sms.",
            ],
          },
          {
            type: "p",
            text: "Den som öppnar länken ser ämne, årskurs, provdatum, din beskrivning av provet, uppgifterna och hur långt du har kommit. Dina svar, glosor och din statistik visas inte.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Alla med länken kan se planen",
            text: "Dela den bara med personer du litar på. Länken fungerar så länge provet finns kvar i appen.",
          },
        ],
      },
    ],
  },
  {
    id: "ova",
    title: "Öva",
    sections: [
      {
        id: "ovningar",
        title: "Öva på E-, C- och A-nivå",
        summary: "Få övningar till en uppgift, svara med egna ord och få ledtrådar.",
        tags: ["övning", "betyg", "rätta", "ledtråd", "nivå", "uppgift"],
        blocks: [
          {
            type: "p",
            text: "Välj Öva på en uppgift i provets plan, eller Gör uppgift på startsidan. AI skapar då övningar på nivå E, C och A.",
          },
          {
            type: "ol",
            items: [
              "Skriv ditt svar och välj Rätta mitt svar.",
              "Är svaret inte rätt får du en ledtråd i stället för facit. Prova igen.",
              "Behöver du mer hjälp kan du välja Lär dig detta först och få en genomgång.",
              "När du har svarat rätt kan du välja Ny liknande fråga.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "AI kan ha fel",
            text: "Rättningen och nivåerna är vägledning, inte ett betyg. Fråga din lärare om något verkar konstigt.",
          },
          {
            type: "faq",
            items: [
              {
                q: "Sparas mina svar?",
                a: "Ja, dina svar och resultat sparas för att din statistik ska stämma. Du kan radera allt under Konto.",
              },
            ],
          },
        ],
      },
      {
        id: "genomgangar",
        title: "Genomgångar: läs, lyssna eller se exempel",
        summary: "Få området förklarat på det sätt som passar dig.",
        tags: ["genomgång", "lyssna", "ljud", "mikropodd", "exempel", "förklara"],
        blocks: [
          {
            type: "p",
            text: "Fastnar du i en övning kan du välja Lär dig detta först. Välj sedan hur du vill gå igenom området:",
          },
          {
            type: "ul",
            items: [
              "Läs: en kort text.",
              "Lyssna: en mikropodd som läses upp med en datorröst. Du kan också läsa manuset.",
              "Se exempel: några exempel på området.",
            ],
          },
          {
            type: "p",
            text: "Välj Nu provar vi igen för att gå tillbaka till en ny, lite lättare fråga.",
          },
        ],
      },
      {
        id: "glosor",
        title: "Glosor och ordlistor",
        summary: "Lägg till ord själv eller läs in dem från text, bild eller PDF.",
        tags: ["glosor", "ord", "ordförråd", "importera", "bild", "pdf", "begrepp"],
        blocks: [
          {
            type: "p",
            text: "Du kan ha ordlistor för områdena i ett prov, under fliken Ordförråd, eller skapa en egen ordlista från startsidan.",
          },
          { type: "h", text: "Importera glosor" },
          {
            type: "ol",
            items: [
              "Öppna ordlistan och välj Importera glosor.",
              "Klistra in text eller ladda upp en bild (JPEG, PNG eller WebP) eller en PDF. Filen får vara högst 3 MB.",
              "Granska orden och ändra det som blev fel.",
              "Välj Spara glosor.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Granska innan du sparar",
            text: "AI läser av innehållet och kan missa eller misstolka ord. Ord som redan finns i listan märks Finns redan.",
          },
          { type: "h", text: "Öva glosor" },
          {
            type: "p",
            text: "Skriv definitionen, välj Kolla och jämför med rätt svar. Du avgör själv om du hade rätt. Efter rundan kan du öva bara på orden du hade fel på. Att öva glosor använder inte AI.",
          },
        ],
      },
      {
        id: "statistik",
        title: "Förstå din statistik",
        summary: "Se resultat per nivå, ämne och område, och vad du bör repetera.",
        tags: ["statistik", "poäng", "framsteg", "repetition", "utveckling"],
        blocks: [
          {
            type: "p",
            text: "Statistiken bygger på uppgifterna du har bockat av och övningarna du har gjort. Snittpoängen går från 0 till 100, och 60 eller mer räknas som godkänt i appen.",
          },
          {
            type: "p",
            text: "Repetitionsförslag visar områden där det kan vara bra att öva mer.",
          },
          {
            type: "callout",
            tone: "info",
            text: "Poängen kommer från AI-rättning. Den är vägledning och säger inte vilket betyg du får.",
          },
        ],
      },
    ],
  },
  {
    id: "ai",
    title: "AI i Studieplan",
    sections: [
      {
        id: "anvandning",
        title: "Din AI-användning och dina gränser",
        summary: "Hur många AI-anrop du har per månad och vad som räknas.",
        tags: ["ai", "gräns", "kvot", "anrop", "tokens", "slut", "månad"],
        blocks: [
          {
            type: "p",
            text: "Varje gång AI gör något åt dig är det ett anrop. Du har ett antal anrop per funktion och kalendermånad:",
          },
          {
            type: "ul",
            items: [
              `Studieplaner: ${Q.study_plan}`,
              `Övningsset: ${Q.exercises}`,
              `Rättning, ledtrådar och nya frågor: ${Q.tutor}`,
              `Genomgångar: ${Q.lesson}`,
              `Uppläst ljud: ${Q.lesson_audio}`,
              `Import av glosor: ${Q.vocabulary_import}`,
            ],
          },
          {
            type: "p",
            text: "Under Konto ser du hur mycket du har använt och när det börjar om. Det sker den första i varje månad klockan 00.00 UTC, alltså klockan 01.00 eller 02.00 svensk tid.",
          },
          { type: "h", text: "Vad räknas?" },
          {
            type: "ul",
            items: [
              "Bara anrop som lyckas räknas. Går något fel dras inget.",
              "Ett svar du rättar är ett anrop. När svaret är rätt görs ett anrop till, för poängen i din statistik.",
              "Övningarna till en uppgift skapas på nytt om du öppnar dem igen efter en stund.",
              "Att bocka av uppgifter, öva glosor och lägga till läxor använder inte AI.",
            ],
          },
          { type: "h", text: "Anrop och tokens" },
          {
            type: "p",
            text: "Gränsen räknar anrop. Tokens är små textbitar som AI läser och skriver, och visar bara hur mycket arbete AI har gjort. Tokens påverkar inte din gräns.",
          },
          {
            type: "faq",
            items: [
              {
                q: "Vad händer när anropen är slut?",
                a: "Den AI-funktionen pausas till nästa månad. Allt du redan har skapat finns kvar, och resten av appen fungerar som vanligt.",
              },
              {
                q: "Varför står det att många använder AI just nu?",
                a: "Appen har också en gemensam gräns för alla användare. Vänta en minut och försök igen. Inget dras från din månad.",
              },
            ],
          },
        ],
      },
      {
        id: "vagledning",
        title: "AI är vägledning, inte facit",
        summary: "Vad AI gör i appen och vad du själv bör kontrollera.",
        tags: ["ai", "fel", "facit", "claude", "openai", "integritet"],
        blocks: [
          {
            type: "p",
            text: "AI skapar studieplaner, övningar, ledtrådar, rättning och genomgångar, och läser av glosor. Det kan bli fel. Lita på din lärare och dina läromedel när de säger något annat.",
          },
          {
            type: "p",
            text: "Text och filer du använder i AI-funktionerna skickas till Anthropic (Claude). Text som ska läsas upp skickas till OpenAI. Läs mer i integritetspolicyn.",
          },
          {
            type: "callout",
            tone: "tip",
            text: "Skriv inte personliga uppgifter om dig själv eller andra i dina svar och beskrivningar. AI behöver dem inte.",
          },
        ],
      },
    ],
  },
  {
    id: "konto",
    title: "Konto och support",
    sections: [
      {
        id: "logga-in",
        title: "Logga in och byt lösenord",
        summary: "Ett Isaly-konto fungerar i alla Isaly-appar.",
        tags: ["logga in", "lösenord", "glömt", "google", "konto", "registrera"],
        blocks: [
          {
            type: "p",
            text: "Du loggar in med e-post och lösenord eller med Google. Har du redan ett konto i en annan Isaly-app använder du samma inloggning här.",
          },
          { type: "h", text: "Glömt lösenordet?" },
          {
            type: "ol",
            items: [
              "Välj Glömt lösenordet? på inloggningssidan.",
              "Skriv din e-postadress.",
              "Öppna länken i mejlet och välj ett nytt lösenord.",
            ],
          },
          {
            type: "callout",
            tone: "info",
            text: "Det nya lösenordet gäller i alla Isaly-appar. Hittar du inget mejl, titta i skräpposten.",
          },
        ],
      },
      {
        id: "radera",
        title: "Radera dina uppgifter",
        summary: "Radera allt du har skapat i Studieplan direkt från kontosidan.",
        tags: ["radera", "ta bort", "konto", "gdpr", "integritet", "data"],
        blocks: [
          {
            type: "p",
            text: "Öppna Konto och välj Radera mina uppgifter. Då försvinner prov, läxor, uppgifter, svar, glosor, statistik, uppgifter om din AI-användning och bifogade skärmdumpar. Delade länkar slutar fungera.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Det går inte att ångra",
            text: "Uppgifterna raderas direkt.",
          },
          {
            type: "p",
            text: "Inloggningen delas med andra Isaly-appar och finns därför kvar. Vill du ta bort hela ditt Isaly-konto mejlar du support@isaly.se.",
          },
        ],
      },
      {
        id: "support",
        title: "Feedback och support",
        summary: "Skicka ett förslag, rapportera ett fel eller få hjälp.",
        tags: ["support", "kontakt", "fel", "bugg", "förslag", "feedback", "hjälp"],
        blocks: [
          {
            type: "ul",
            items: [
              "Feedbackknappen i appen: för förslag och fel. Du kan bifoga en skärmdump.",
              "Sidan Feedback: här ser du det du har skickat.",
              "support@isaly.se: när du behöver hjälp eller inte kan logga in.",
            ],
          },
          {
            type: "callout",
            tone: "tip",
            text: "Berätta vad du gjorde, vad du väntade dig och vad som hände. Skicka aldrig ditt lösenord.",
          },
        ],
      },
    ],
  },
];
