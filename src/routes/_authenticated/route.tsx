import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { analytics } from "@/lib/analytics-sdk";
import { ensureAppAccount } from "@/lib/ensure-app-account";

const trackedSignups = new Set<string>();

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/auth", search: { redirect: location.href } });
    }
    // The profile must exist before the pages load their data. Never throws, see the file.
    const account = await ensureAppAccount(supabase, data.user.id);
    // E-mail sign-ups are counted on /auth. Google sends the browser away, so a new account is
    // known only here: the first visit is the one that creates the profile.
    if (
      account?.profile_created &&
      data.user.app_metadata?.provider === "google" &&
      !trackedSignups.has(data.user.id)
    ) {
      trackedSignups.add(data.user.id);
      analytics.init();
      analytics.identify(data.user.id);
      analytics.track("signup_completed", { method: "google" });
    }
    return { user: data.user };
  },
  component: () => <Outlet />,
});
