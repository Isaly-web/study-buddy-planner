import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { analytics } from "../lib/analytics-sdk";
import { supabase } from "@/integrations/supabase/client";
import { resetAppAccountBootstrap } from "@/lib/ensure-app-account";
import { registerServiceWorker, type ApplyUpdate } from "@/lib/pwa-update";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import { Toaster } from "@/components/ui/sonner";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageProvider, useTranslation } from "@/lib/i18n";
import { FeedbackButton } from "@/components/FeedbackButton";
import { APP_NAME } from "@/lib/app-config";

function NotFoundComponent() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("not_found_title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("not_found_body")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("go_home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const { t } = useTranslation();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {t("page_error_title")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("page_error_body")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("try_again")}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t("go_home")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Fallbacks. Public pages set their own title, description and share tags (public-pages.ts).
      { title: APP_NAME },
      { name: "author", content: "Isaly" },
      { name: "theme-color", content: "#3d7fac" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="sv">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Registers the service worker and offers a reload when a new version is waiting. */
function AppUpdateNotice() {
  const { t } = useTranslation();
  const [apply, setApply] = useState<ApplyUpdate | null>(null);

  useEffect(() => {
    if (import.meta.env.PROD) registerServiceWorker((fn) => setApply(() => fn));
  }, []);

  useEffect(() => {
    if (!apply) return;
    toast(t("app_update.title"), {
      id: "app-update",
      duration: Infinity,
      action: { label: t("app_update.button"), onClick: apply },
    });
  }, [apply, t]);

  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    analytics.init();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.id) {
        analytics.identify(data.session.user.id);
        setSignedIn(true);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        // Forget that the profile was ensured, so the next sign-in runs ensure_app_account() again.
        resetAppAccountBootstrap();
        analytics.reset();
        setSignedIn(false);
      } else if (session?.user?.id) {
        analytics.identify(session.user.id);
        setSignedIn(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <AppUpdateNotice />
        <SiteFooter />
        {signedIn ? <FeedbackButton /> : null}
        <Toaster richColors position="top-center" />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
