// Site-wide settings and links. The apps are separate Flutter web apps on
// their own sub-domains.
export default {
  name: "CoopCircle",
  url: "https://coopcirclehq.com",
  description:
    "Savings, dues, loans and payments for every branch of your cooperative society, and an app where members can see their own accounts.",
  locale: "en_NG",

  apps: {
    staff: "https://staff.coopcirclehq.com",
    member: "https://member.coopcirclehq.com",
    signUp: "https://staff.coopcirclehq.com/create-society",
    staffSignIn: "https://staff.coopcirclehq.com/sign-in",
    memberSignIn: "https://member.coopcirclehq.com/sign-in",
  },

  // The apps in the stores. appStore stays null until the iPhone apps are
  // listed: the pages then say "coming soon" instead of linking.
  stores: {
    staff: { googlePlay: "https://play.google.com/store/apps/details?id=com.coopcircle.staff", appStore: null },
    member: { googlePlay: "https://play.google.com/store/apps/details?id=com.coopcircle.member", appStore: null },
  },

  // In the footer, and the Organization's sameAs for search engines.
  social: [
    { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/coopcirclehq" },
    { name: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/company/coopcircle" },
    { name: "Facebook", icon: "facebook", url: "https://www.facebook.com/coopcircle/" },
    { name: "X", icon: "twitter-x", url: "https://x.com/coopcircle" },
  ],

  // ⚠ Confirm before launch: the registered company and the inboxes below
  // are used on the Contact, Privacy and Terms pages.
  company: {
    name: "CoopCircle",
    legalName: "CoopCircle", // the registered company name, e.g. "… Limited"
    country: "Nigeria",
    address: "", // registered address; left out of the pages while empty
    email: "hello@coopcirclehq.com",
    // Calls and WhatsApp are different numbers. The brochure has them too.
    phone: { text: "+234 805 666 6177", url: "tel:+2348056666177" },
    whatsapp: {
      text: "+234 810 251 1920",
      url: "https://wa.me/2348102511920",
      // With the message already written, the same as the brochure's.
      messageUrl: "https://wa.me/2348102511920?text=Hello%2C%20I%20would%20like%20to%20learn%20more%20about%20CoopCircle%2C%20how%20it%20can%20benefit%20my%20cooperative%20society%2C%20and%20how%20much%20it%20costs.",
    },
    // "Request pricing": the form. ?plan=growth chooses the plan on it.
    pricingUrl: "/request-pricing/",
    privacyEmail: "privacy@coopcirclehq.com",
    legalUpdated: "29 December 2026",
  },

  // Cloudflare Turnstile (spam protection on the contact form): the public
  // site key, set as CF_TURNSTILE_SITE_KEY in Cloudflare Pages. Empty: off.
  turnstileSiteKey: process.env.CF_TURNSTILE_SITE_KEY || "",

  // Cloudflare Web Analytics (no cookies, so no banner). Empty: off.
  // Set it in Cloudflare Pages → Settings → Environment variables.
  analyticsToken: process.env.CF_ANALYTICS_TOKEN || "",

  // Google Tag Manager (Google Analytics). It sets cookies, so it only loads
  // after the visitor allows it in the cookie banner, and only on
  // gtmHosts: not on localhost or Cloudflare preview links. Empty: off, with
  // no banner. GTM_ID in Cloudflare Pages overrides it.
  gtmId: process.env.GTM_ID ?? "GTM-WDJ7RRBP",
  gtmHosts: ["coopcirclehq.com", "www.coopcirclehq.com"],
};
