// The plans as they stand in the app (`public.subscription_plans`, coopcircle
// docs/12-subscriptions.md). Paid plans show no amounts: societies ask for
// prices (site.js → company.pricingUrl). `branches` only where a plan has
// several: most societies have one office (README → Writing).
export default [
  {
    code: "free",
    name: "Free",
    price: "₦0",
    blurb: "Try CoopCircle with a small group.",
    members: "10 members",
    staff: "2 staff",
    highlights: ["Savings, dues and loans", "CoopMember app", "Downloading all your data"],
  },
  {
    code: "starter",
    name: "Starter",
    price: "On request",
    blurb: "For a society getting organised.",
    members: "50 members",
    staff: "3 staff",
    highlights: ["Unlimited savings and loan types", "Members pay in the app", "Main reports and statements", "Expenses", "Upload from Excel", "Free help moving your records", "Free set-up and staff training"],
  },
  {
    code: "growth",
    name: "Growth",
    price: "On request",
    popular: true,
    blurb: "For a growing society.",
    members: "200 members",
    staff: "10 staff",
    highlights: ["Member credit scores", "Reports on dues, cash and more", "Automatic reminders", "Free help moving your records", "Free set-up and staff training"],
  },
  {
    code: "professional",
    name: "Professional",
    price: "On request",
    blurb: "For societies with branches.",
    members: "500 members",
    staff: "20 staff",
    branches: "5 branches",
    highlights: ["Approval steps and change history", "Reports on changes over time", "Free help moving your records", "Free set-up and staff training"],
  },
  {
    code: "enterprise",
    name: "Enterprise",
    price: "On request",
    blurb: "For unions and large societies.",
    members: "Members as agreed",
    staff: "Unlimited staff",
    branches: "Unlimited branches",
    highlights: ["Reports for the whole society together", "Limits we agree with you", "Free help moving your records", "Free set-up and staff training"],
  },
];
