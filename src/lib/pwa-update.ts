// Registers the service worker (/sw.js) and reports when a new version is waiting. No React.
// The caller shows the prompt; calling `apply` activates the new worker and the page reloads once.

export type ApplyUpdate = () => void;

export function registerServiceWorker(onUpdateReady: (apply: ApplyUpdate) => void): void {
  if (typeof window === "undefined" || !window.isSecureContext) return;
  if (!("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;

  // The first install claims the page too; only reload when an existing worker is replaced.
  const hadController = Boolean(sw.controller);
  let reloading = false;
  sw.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  const offer = (worker: ServiceWorker) =>
    onUpdateReady(() => worker.postMessage({ type: "SKIP_WAITING" }));

  sw.register("/sw.js", { scope: "/" })
    .then((reg) => {
      if (reg.waiting && sw.controller) offer(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && sw.controller) offer(worker);
        });
      });
      // Installed apps stay open for days: look for a new deploy whenever the app is shown again.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    })
    .catch(() => {
      /* No service worker: the app still works online, just without offline support. */
    });
}
