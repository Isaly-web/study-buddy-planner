import { AI_MONTHLY_QUOTA } from "@/lib/ai-plan";
import type { HelpCategory } from "./content";

const Q = AI_MONTHLY_QUOTA.beta;

// Much of the app itself is only in Swedish so far, so buttons are named as they are shown.
export const HELP_EN: HelpCategory[] = [
  {
    id: "kom-igang",
    title: "Getting started",
    sections: [
      {
        id: "sa-funkar-det",
        title: "How Studieplan works",
        summary: "From exam date to a plan for each day, in three steps.",
        tags: ["start", "overview", "begin"],
        blocks: [
          {
            type: "p",
            text: "Studieplan helps you know what to study today. You say what the exam is about and when it is, and the app divides the content into topics and tasks up to the exam day.",
          },
          {
            type: "ol",
            items: [
              "Choose “Lägg till” (Add) on the start page and pick Prov (exam), Läxa (homework) or Ordförråd (vocabulary).",
              "Do today's tasks. They are listed under “Dagens uppgifter” on the start page.",
              "Tick off what you have finished. Then you see how far you have come.",
            ],
          },
          {
            type: "ul",
            items: [
              "Exam: a day-by-day plan created by AI, with exercises for each task.",
              "Homework: a task with a due date. The app adds study sessions up to that date, without AI.",
              "Vocabulary: your own word list to practise whenever you like.",
            ],
          },
          {
            type: "faq",
            items: [
              {
                q: "What does Studieplan cost?",
                a: "The service is free during the beta period.",
              },
              {
                q: "How old do I have to be?",
                a: "You must be at least 13 years old to create an account.",
              },
            ],
          },
        ],
      },
      {
        id: "installera-appen",
        title: "Install the app on your phone or computer",
        summary: "Add Studieplan to your home screen so it opens like any other app.",
        tags: ["install", "home screen", "iphone", "android", "mobile", "offline", "update"],
        blocks: [
          {
            type: "p",
            text: "Studieplan is not in the App Store or Google Play. You install it straight from the browser.",
          },
          { type: "h", text: "iPhone and iPad" },
          {
            type: "ol",
            items: ["Open Studieplan in Safari.", "Tap Share.", "Choose “Add to Home Screen”."],
          },
          { type: "h", text: "Android" },
          {
            type: "ol",
            items: [
              "Open Studieplan in Chrome.",
              "Open the browser menu.",
              "Choose “Install app” or “Add to Home screen”.",
            ],
          },
          { type: "h", text: "Computer" },
          {
            type: "p",
            text: "Chrome and Edge show an install button in the address bar when the app can be installed.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Internet is needed",
            text: "The app needs internet to show and save your plan. Without a connection you see a page that says you are offline.",
          },
          {
            type: "p",
            text: "When there is a new version, a message appears with an Update button. You decide when to update.",
          },
        ],
      },
    ],
  },
  {
    id: "planera",
    title: "Plan",
    sections: [
      {
        id: "prov",
        title: "Create a study plan for an exam",
        summary: "Say what the exam is about and get tasks spread out up to the exam day.",
        tags: ["exam", "study plan", "topics", "date", "delete"],
        blocks: [
          {
            type: "ol",
            items: [
              "Choose “Lägg till” (Add) and then “Prov” (Exam).",
              "Fill in the subject and exam date. The school year is optional but helps the AI find the right level.",
              "Write what the exam is about: chapters, topics and what the teacher has said.",
              "Choose “Skapa studieplan” (Create study plan).",
            ],
          },
          {
            type: "callout",
            tone: "tip",
            text: "The more you write about the exam, the better the plan. The exam date must be tomorrow at the earliest.",
          },
          {
            type: "p",
            text: "The exam page shows the plan day by day or by topic. Tasks from earlier days that you have not ticked off are marked “Missad” (Missed).",
          },
          {
            type: "p",
            text: "You delete an exam with the bin on its card on the start page. Its tasks disappear too, and a shared link stops working.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Check the plan",
            text: "The plan is an AI suggestion. Compare it with what your teacher has said, so nothing important is missing.",
          },
        ],
      },
      {
        id: "laxor",
        title: "Add homework",
        summary: "A simple task with a due date and a few study sessions on the way.",
        tags: ["homework", "task", "due date", "session"],
        blocks: [
          {
            type: "ol",
            items: [
              "Choose “Lägg till” (Add) and then “Läxa” (Homework).",
              "Fill in the subject, when it is due and what you have to do.",
              "Choose “Lägg till läxa” (Add homework).",
            ],
          },
          {
            type: "p",
            text: "The app adds study sessions up to the due date. Homework does not use AI, so it has no exercises, topics or vocabulary.",
          },
        ],
      },
      {
        id: "planvyn",
        title: "See what to study and when",
        summary: "The plan view collects tasks from all your exams and homework.",
        tags: ["plan", "week", "today", "upcoming", "calendar"],
        blocks: [
          {
            type: "ul",
            items: [
              "“Idag” (Today): what to do today.",
              "“Denna vecka” (This week): the rest of the week, day by day.",
              "“Kommande” (Upcoming): everything further ahead.",
            ],
          },
          {
            type: "p",
            text: "Tick off a task when it is done. You can remove the tick if you pressed the wrong one.",
          },
        ],
      },
      {
        id: "dela",
        title: "Share the plan with an adult",
        summary:
          "A link shows the plan without signing in. The person who has it cannot change anything.",
        tags: ["share", "link", "parent", "guardian", "teacher"],
        blocks: [
          {
            type: "ol",
            items: [
              "Open the exam.",
              "Choose “Dela med vårdnadshavare” (Share with guardian).",
              "Copy the link and send it yourself, for example in a text message.",
            ],
          },
          {
            type: "p",
            text: "The person who opens the link sees the subject, school year, exam date, your description of the exam, the tasks and how far you have come. Your answers, vocabulary and statistics are not shown.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Anyone with the link can see the plan",
            text: "Share it only with people you trust. The link works for as long as the exam is in the app.",
          },
        ],
      },
    ],
  },
  {
    id: "ova",
    title: "Practise",
    sections: [
      {
        id: "ovningar",
        title: "Practise at level E, C and A",
        summary: "Get exercises for a task, answer in your own words and get hints.",
        tags: ["exercise", "grade", "correct", "hint", "level", "task"],
        blocks: [
          {
            type: "p",
            text: "Choose “Öva” (Practise) on a task in the exam plan, or “Gör uppgift” (Do task) on the start page. AI then creates exercises at the Swedish grade levels E, C and A.",
          },
          {
            type: "ol",
            items: [
              "Write your answer and choose “Rätta mitt svar” (Check my answer).",
              "If the answer is not right you get a hint instead of the solution. Try again.",
              "If you need more help you can choose “Lär dig detta först” (Learn this first) and get a walkthrough.",
              "When you have answered correctly you can choose “Ny liknande fråga” (New similar question).",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "AI can be wrong",
            text: "The feedback and the levels are guidance, not a grade. Ask your teacher if something seems odd.",
          },
          {
            type: "faq",
            items: [
              {
                q: "Are my answers saved?",
                a: "Yes, your answers and results are saved so that your statistics are correct. You can delete everything under Account.",
              },
            ],
          },
        ],
      },
      {
        id: "genomgangar",
        title: "Walkthroughs: read, listen or see examples",
        summary: "Get the topic explained in the way that suits you.",
        tags: ["walkthrough", "listen", "audio", "podcast", "example", "explain"],
        blocks: [
          {
            type: "p",
            text: "If you get stuck in an exercise you can choose “Lär dig detta först” (Learn this first). Then choose how to go through the topic:",
          },
          {
            type: "ul",
            items: [
              "“Läs” (Read): a short text.",
              "“Lyssna” (Listen): a micro podcast read by a computer voice. You can also read the script.",
              "“Se exempel” (See examples): a few examples of the topic.",
            ],
          },
          {
            type: "p",
            text: "Choose “Nu provar vi igen” (Let's try again) to go back to a new, slightly easier question.",
          },
        ],
      },
      {
        id: "glosor",
        title: "Vocabulary and word lists",
        summary: "Add words yourself or read them from text, an image or a PDF.",
        tags: ["vocabulary", "words", "import", "image", "pdf", "terms"],
        blocks: [
          {
            type: "p",
            text: "You can have word lists for the topics of an exam, under the Vocabulary tab, or create your own list from the start page.",
          },
          { type: "h", text: "Import words" },
          {
            type: "ol",
            items: [
              "Open the list and choose Import vocabulary.",
              "Paste text or upload an image (JPEG, PNG or WebP) or a PDF. The file may be at most 3 MB.",
              "Review the words and change what is wrong.",
              "Save the words.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Review before you save",
            text: "AI reads the content and may miss or misread words. Words already in the list are marked.",
          },
          { type: "h", text: "Practise words" },
          {
            type: "p",
            text: "Write the definition, check it and compare with the right answer. You decide whether you were right. After the round you can practise only the words you got wrong. Practising words does not use AI.",
          },
        ],
      },
      {
        id: "statistik",
        title: "Understand your statistics",
        summary: "See results per level, subject and topic, and what to revise.",
        tags: ["statistics", "score", "progress", "revision", "development"],
        blocks: [
          {
            type: "p",
            text: "The statistics are based on the tasks you have ticked off and the exercises you have done. The average score goes from 0 to 100, and 60 or more counts as a pass in the app.",
          },
          {
            type: "p",
            text: "“Repetitionsförslag” (Revision suggestions) shows topics where more practice may help.",
          },
          {
            type: "callout",
            tone: "info",
            text: "The scores come from AI feedback. They are guidance and do not say which grade you will get.",
          },
        ],
      },
    ],
  },
  {
    id: "ai",
    title: "AI in Studieplan",
    sections: [
      {
        id: "anvandning",
        title: "Your AI use and your limits",
        summary: "How many AI calls you have per month and what counts.",
        tags: ["ai", "limit", "quota", "calls", "tokens", "used up", "month"],
        blocks: [
          {
            type: "p",
            text: "Each time AI does something for you is one call. You have a number of calls per feature and calendar month:",
          },
          {
            type: "ul",
            items: [
              `Study plans: ${Q.study_plan}`,
              `Exercise sets: ${Q.exercises}`,
              `Feedback, hints and new questions: ${Q.tutor}`,
              `Walkthroughs: ${Q.lesson}`,
              `Read-aloud audio: ${Q.lesson_audio}`,
              `Vocabulary imports: ${Q.vocabulary_import}`,
            ],
          },
          {
            type: "p",
            text: "Under Account you see how much you have used and when it starts again. That happens on the first of each month at 00:00 UTC, which is 01:00 or 02:00 in Sweden.",
          },
          { type: "h", text: "What counts?" },
          {
            type: "ul",
            items: [
              "Only calls that succeed count. If something goes wrong, nothing is deducted.",
              "Checking an answer is one call. When the answer is right there is one more, for the score in your statistics.",
              "The exercises for a task are created anew if you open them again after a while.",
              "Ticking off tasks, practising words and adding homework do not use AI.",
            ],
          },
          { type: "h", text: "Calls and tokens" },
          {
            type: "p",
            text: "The limit counts calls. Tokens are small pieces of text that AI reads and writes, and only show how much work the AI has done. Tokens do not affect your limit.",
          },
          {
            type: "faq",
            items: [
              {
                q: "What happens when I have no calls left?",
                a: "That AI feature is paused until next month. Everything you have already created is still there, and the rest of the app works as usual.",
              },
              {
                q: "Why does it say that many people are using AI right now?",
                a: "The app also has a shared limit for all users. Wait a minute and try again. Nothing is deducted from your month.",
              },
            ],
          },
        ],
      },
      {
        id: "vagledning",
        title: "AI is guidance, not the answer key",
        summary: "What AI does in the app and what you should check yourself.",
        tags: ["ai", "wrong", "answer key", "claude", "openai", "privacy"],
        blocks: [
          {
            type: "p",
            text: "AI creates study plans, exercises, hints, feedback and walkthroughs, and reads vocabulary. It can be wrong. Trust your teacher and your textbooks when they say something else.",
          },
          {
            type: "p",
            text: "Text and files you use in the AI features are sent to Anthropic (Claude). Text to be read aloud is sent to OpenAI. Read more in the privacy policy.",
          },
          {
            type: "callout",
            tone: "tip",
            text: "Do not write personal details about yourself or others in your answers and descriptions. AI does not need them.",
          },
        ],
      },
    ],
  },
  {
    id: "konto",
    title: "Account and support",
    sections: [
      {
        id: "logga-in",
        title: "Sign in and change your password",
        summary: "One Isaly account works in every Isaly app.",
        tags: ["sign in", "log in", "password", "forgot", "google", "account", "register"],
        blocks: [
          {
            type: "p",
            text: "You sign in with email and password or with Google. If you already have an account in another Isaly app, use the same sign-in here.",
          },
          { type: "h", text: "Forgot your password?" },
          {
            type: "ol",
            items: [
              "Choose Forgot your password? on the sign-in page.",
              "Enter your email address.",
              "Open the link in the email and choose a new password.",
            ],
          },
          {
            type: "callout",
            tone: "info",
            text: "The new password applies in every Isaly app. If you cannot find the email, check your spam folder.",
          },
        ],
      },
      {
        id: "radera",
        title: "Delete your data",
        summary: "Delete everything you have created in Studieplan from the account page.",
        tags: ["delete", "remove", "account", "gdpr", "privacy", "data"],
        blocks: [
          {
            type: "p",
            text: "Open Account and choose to delete your data. This removes exams, homework, tasks, answers, vocabulary, statistics, records of your AI use and attached screenshots. Shared links stop working.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "This cannot be undone",
            text: "The data is deleted immediately.",
          },
          {
            type: "p",
            text: "Your sign-in is shared with other Isaly apps, so it remains. To delete your whole Isaly account, email support@isaly.se.",
          },
        ],
      },
      {
        id: "support",
        title: "Feedback and support",
        summary: "Send a suggestion, report a problem or get help.",
        tags: ["support", "contact", "problem", "bug", "suggestion", "feedback", "help"],
        blocks: [
          {
            type: "ul",
            items: [
              "The feedback button in the app: for suggestions and problems. You can attach a screenshot.",
              "The Feedback page: shows what you have sent.",
              "support@isaly.se: when you need help or cannot sign in.",
            ],
          },
          {
            type: "callout",
            tone: "tip",
            text: "Tell us what you did, what you expected and what happened. Never send your password.",
          },
        ],
      },
    ],
  },
];
