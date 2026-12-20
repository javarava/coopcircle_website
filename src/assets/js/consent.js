// coopcirclehq.com: the cookie banner, and Google Tag Manager once the
// visitor allows analytics cookies. Nothing from Google loads before that.
//
// The choice is kept in localStorage for 12 months, then we ask again.
// "Cookie settings" (footer, Cookies page) opens the banner to change it.
(() => {
  const banner = document.querySelector("[data-consent]");
  if (!banner) return;

  const KEY = "cc-consent";
  const YEAR = 365 * 24 * 60 * 60 * 1000;
  const gtmId = banner.dataset.gtmId;
  const hosts = (banner.dataset.gtmHosts || "").split(",").filter(Boolean);

  // Consent Mode: everything off until the visitor says yes. We never use
  // advertising, so the ad settings stay off even then.
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });

  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && (saved.analytics === "granted" || saved.analytics === "denied") && Date.now() - saved.at < YEAR) {
        return saved.analytics;
      }
    } catch {
      // Storage blocked or a broken value: ask again.
    }
    return null;
  };

  const save = (analytics) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ analytics, at: Date.now() }));
    } catch {
      // Storage blocked: the choice lasts for this page only.
    }
  };

  let loaded = false;
  const loadGtm = () => {
    if (loaded || !gtmId || !hosts.includes(location.hostname)) return;
    loaded = true;
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(gtmId);
    document.head.appendChild(script);
  };

  // Google Analytics' cookies (_ga, _ga_<id>…), on this host and the domain.
  const clearGoogleCookies = () => {
    const parts = location.hostname.split(".");
    const domains = ["", location.hostname, "." + parts.slice(-2).join(".")];
    document.cookie.split(";").forEach((c) => {
      const name = c.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat)/.test(name)) return;
      domains.forEach((d) => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? "; domain=" + d : ""}`;
      });
    });
  };

  const show = () => {
    banner.classList.remove("is-leaving");
    banner.hidden = false;
  };
  // Slides away first (see _consent.scss), unless the visitor prefers less motion.
  const hide = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      banner.hidden = true;
      return;
    }
    banner.classList.add("is-leaving");
    setTimeout(() => {
      if (banner.classList.contains("is-leaving")) {
        banner.hidden = true;
        banner.classList.remove("is-leaving");
      }
    }, 200);
  };

  banner.querySelector("[data-consent-allow]")?.addEventListener("click", () => {
    save("granted");
    hide();
    loadGtm();
  });

  banner.querySelector("[data-consent-deny]")?.addEventListener("click", () => {
    save("denied");
    hide();
    if (loaded) {
      // Tag Manager can't be unloaded: turn it off, clear its cookies, and
      // reload so the page runs without it.
      window.gtag("consent", "update", { analytics_storage: "denied" });
      clearGoogleCookies();
      location.reload();
    } else {
      clearGoogleCookies();
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-consent-open]")) return;
    e.preventDefault();
    show();
    banner.querySelector("[data-consent-allow]")?.focus();
  });

  const choice = read();
  if (choice === "granted") loadGtm();
  else if (choice === null) show();
})();
