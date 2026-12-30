// The header's menus and the footer's columns. Pages not built yet (phases
// 2–4) are linked already; they 404 until they exist.
export default {
  product: [
    { title: "Savings and contributions", text: "Savings types, savings plans, interest and dues.", icon: "piggy-bank", url: "/product/savings/" },
    { title: "Loans", text: "Applications, guarantors, approvals and repayments.", icon: "cash-coin", url: "/product/loans/" },
    { title: "Member payments", text: "Members pay online or by bank transfer, straight to you.", icon: "phone", url: "/product/payments/" },
    { title: "Cash and staff", text: "Cash at hand, cash hand-ins, and what each person can do.", icon: "cash-stack", url: "/product/cash-and-staff/" },
    { title: "Reports and statements", text: "Member statements and society reports, as a PDF or spreadsheet.", icon: "file-earmark-bar-graph", url: "/product/reports/" },
    { title: "Shares and dividends", text: "Share capital, certificates and dividends.", icon: "pie-chart", url: "/product/shares/" },
    { title: "Empowerment and insurance", text: "Grants members apply for, and insurance cover.", icon: "heart-pulse", url: "/product/empowerment/" },
    { title: "Notices", text: "Announcements to members, staff or everyone.", icon: "megaphone", url: "/product/notices/" },
  ],
  audiences: [
    { title: "Presidents and leadership", text: "See the whole society and approve what matters.", icon: "bank", url: "/for/leadership/" },
    { title: "Treasurers and financial secretaries", text: "Payments, approvals and accounts that add up.", icon: "calculator", url: "/for/treasurers/" },
    { title: "Staff", text: "Record payments and serve members quickly.", icon: "people", url: "/for/staff/" },
    { title: "Members", text: "Your savings, loans and payments on your phone.", icon: "person-badge", url: "/for/members/" },
  ],
  // Pages for each type of society (for search: docs/11 → Meta tags and search).
  societyTypes: [
    { title: "Credit and thrift cooperatives", text: "Savings, salary deductions, loans and credit scores.", icon: "building", url: "/for/credit-cooperatives/" },
    { title: "Multipurpose cooperatives", text: "Savings, loans, shares and funds together.", icon: "grid", url: "/for/multipurpose-cooperatives/" },
    { title: "Farmers’ cooperatives", text: "Savings, loans, programmes and farm cover.", icon: "tree", url: "/for/agricultural-cooperatives/" },
  ],
  company: [
    { title: "About", url: "/about/" },
    { title: "Security", url: "/security/" },
    { title: "Pricing", url: "/pricing/" },
    { title: "Contact us", url: "/contact/" },
  ],
  // The Resources menu and footer column. Add Guides once the first one is
  // approved (README → Guides). The tools themselves are in tools.js.
  resources: [
    { title: "Blog", text: "News and practical advice for your society.", icon: "newspaper", url: "/blog/" },
    { title: "Free tools", text: "Calculators for loans, savings and dividends.", icon: "calculator", url: "/tools/" },
    { title: "Help Center", text: "Step-by-step help with CoopStaff and CoopMember.", icon: "life-preserver", url: "/help/" },
  ],
  help: [
    { title: "Help for staff", url: "/help/staff/" },
    { title: "Help for members", url: "/help/members/" },
  ],
  legal: [
    { title: "Privacy", url: "/privacy/" },
    { title: "Terms", url: "/terms/" },
    { title: "Cookies", url: "/cookies/" },
  ],
};
