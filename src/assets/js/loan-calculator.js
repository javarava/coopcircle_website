// /tools/loan-calculator/: works everything out as you type (tool-math.js).
// Nothing is sent anywhere.
(() => {
  const { loan, naira, number } = window.CoopTools;
  const $ = (id) => document.getElementById(id);
  const form = $("loan-form");
  if (!form) return;

  const NOTES = {
    flat: "Interest on the whole amount for the whole loan period.",
    reducing_balance: "Interest only on what is still owed, so it gets smaller each time.",
    upfront: "The interest is taken from the loan before the member receives it.",
  };
  const PERIODS = {
    monthly: ["Number of months", 120],
    biweekly: ["Number of repayments", 260],
    weekly: ["Number of weeks", 520],
    quarterly: ["Number of repayments", 40],
    one_off: ["Months until repaid", 120],
  };
  const date = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

  const now = new Date();
  $("start").value = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");

  function problem(id, text) {
    const p = $(`${id}-error`);
    p.textContent = text || "";
    p.hidden = !text;
    $(id).classList.toggle("is-invalid", !!text);
    if (text) $(id).setAttribute("aria-invalid", "true");
    else $(id).removeAttribute("aria-invalid");
    return !!text;
  }

  function blank() {
    for (const id of ["each", "interest", "repay", "last", "received"]) $(id).textContent = "–";
    $("plan").replaceChildren();
    $("share").classList.add("disabled");
    $("share").setAttribute("aria-disabled", "true");
    $("share").removeAttribute("href");
    $("print").disabled = true;
  }

  function update() {
    const frequency = $("frequency").value;
    const method = $("method").value;
    const [periodLabel, most] = PERIODS[frequency];
    $("period-label").textContent = periodLabel;
    $("method-note").textContent = NOTES[method];

    const amount = number($("amount").value);
    const rate = number($("rate").value);
    const period = number($("period").value);
    const monthly = $("per").value === "month";
    const yearlyRate = monthly ? rate * 12 : rate;

    const bad = [
      problem("amount", amount > 0 && amount <= 1e9 ? "" : "Enter an amount from ₦1 to ₦1,000,000,000."),
      problem("rate", yearlyRate >= 0 && yearlyRate <= 240 ? "" : `Enter a rate from 0 to ${monthly ? 20 : 240}.`),
      problem("period", Number.isInteger(period) && period >= 1 && period <= most ? "" : `Enter a whole number from 1 to ${most}.`),
    ];
    if (bad.includes(true)) return blank();

    const start = new Date(`${$("start").value}T00:00:00Z`);
    const from = Number.isNaN(start.getTime()) ? new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) : start;
    const q = loan({ amount: Math.round(amount * 100) / 100, yearlyRate, method, frequency, period, start: from });
    if (q.received <= 0) {
      problem("rate", "The interest is more than the loan. Try a lower rate or a shorter period.");
      return blank();
    }

    const one = q.rows.length === 1;
    const last = q.rows[q.rows.length - 1];
    $("each-label").textContent = one ? "One repayment of" : `${q.rows.length} repayments of`;
    $("each").textContent = naira(q.rows[0].total);
    $("interest").textContent = naira(q.interest);
    $("repay").textContent = naira(q.repay);
    $("received").textContent = naira(q.received);
    $("received-row").hidden = method !== "upfront";
    $("last").textContent = `${naira(last.total)} on ${date(last.due)}`;

    $("plan").replaceChildren(
      ...q.rows.map((r) => {
        const tr = document.createElement("tr");
        for (const text of [r.k, date(r.due), naira(r.repaid), naira(r.interest), naira(r.total), naira(r.owed)]) {
          const td = document.createElement("td");
          td.textContent = text;
          tr.append(td);
        }
        return tr;
      }),
    );

    const type = $("method").selectedOptions[0].text.toLowerCase();
    const lines = [
      `Loan of ${naira(amount)} at ${rate}% ${monthly ? "a month" : "a year"} (${type} interest)`,
      ...(method === "upfront" ? [`Member receives: ${naira(q.received)}`] : []),
      one ? `One repayment: ${naira(last.total)}` : `${q.rows.length} repayments of ${naira(q.rows[0].total)}`,
      `Total interest: ${naira(q.interest)}`,
      `Total to repay: ${naira(q.repay)}`,
      `Last repayment: ${naira(last.total)} on ${date(last.due)}`,
      "An estimate, without fees.",
      "https://coopcirclehq.com/tools/loan-calculator/",
    ];
    $("share").href = `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
    $("share").classList.remove("disabled");
    $("share").removeAttribute("aria-disabled");
    $("print").disabled = false;
  }

  // Commas go in when you leave the box, not while typing.
  $("amount").addEventListener("blur", () => {
    const n = number($("amount").value);
    if (n > 0) $("amount").value = n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  $("print").addEventListener("click", () => window.print());
  update();
})();
