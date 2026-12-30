// /tools/savings-interest-calculator/: one member's interest for a period, by
// three methods (tool-math.js). Nothing is sent anywhere.
(() => {
  const { savings, naira, number } = window.CoopTools;
  const $ = (id) => document.getElementById(id);
  const form = $("interest-form");
  if (!form) return;
  const MOST = 40;
  const LONGEST = 366;
  const NAMES = { average: "Average balance", lowest: "Lowest balance", closing: "Closing balance" };
  const make = (tag, props, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };
  const day = (text) => (/^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00Z`) : null);
  const show = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const commas = (input) =>
    input.addEventListener("blur", () => {
      const n = number(input.value);
      if (n > 0) input.value = n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
    });
  let made = 0;

  function mark(input, bad) {
    input.classList.toggle("is-invalid", bad);
    if (bad) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }
  function say(id, text) {
    $(id).textContent = text;
    $(id).hidden = !text;
    return !!text;
  }

  function addMove(kind = "in", date = "", amount = "") {
    const k = ++made;
    const type = make("select", { className: "form-select", id: `kind-${k}` }, new Option("Paid in", "in"), new Option("Taken out", "out"));
    type.value = kind;
    const when = make("input", { className: "form-control", id: `date-${k}`, type: "date", value: date });
    const much = make("input", { className: "form-control", id: `amount-${k}`, inputMode: "decimal", autocomplete: "off", value: amount });
    const error = make("p", { className: "tool-error", id: `move-error-${k}`, hidden: true });
    for (const input of [when, much]) input.setAttribute("aria-describedby", error.id);
    commas(much);
    const cell = (label, input) => make("div", {}, make("label", { className: "form-label", htmlFor: input.id, textContent: label }), input);
    const remove = make("button", { type: "button", className: "btn btn-link btn-sm px-0", textContent: "Remove" });
    const row = make(
      "fieldset",
      { className: "tool-line" },
      make("legend", { className: "visually-hidden", textContent: `Money in or out ${k}` }),
      make("div", { className: "tool-pair" }, cell("What happened", type), cell("Date", when)),
      make("div", { className: "mt-2" }, cell("Amount (₦)", much)),
      error,
      remove,
    );
    remove.addEventListener("click", () => {
      row.remove();
      update();
      $("add").focus();
    });
    row.parts = { type, when, much, error };
    $("moves").append(row);
    return row;
  }

  function finish(ready) {
    $("share").classList.toggle("disabled", !ready);
    $("print").disabled = !ready;
    if (ready) $("share").removeAttribute("aria-disabled");
    else {
      $("share").removeAttribute("href");
      $("share").setAttribute("aria-disabled", "true");
      $("chosen").textContent = "–";
      $("methods").replaceChildren();
      $("spans").replaceChildren();
    }
  }

  function update() {
    const method = $("method").value;
    $("chosen-label").textContent = `Interest by ${NAMES[method].toLowerCase()}`;
    const rows = [...$("moves").children];
    $("add").hidden = rows.length >= MOST;

    const opening = number($("opening").value);
    const rate = number($("rate").value);
    const start = day($("from").value);
    const end = day($("to").value);
    const days = start && end ? (end - start) / 864e5 + 1 : 0;
    const badOpening = !(opening >= 0 && opening <= 1e9);
    const badRate = !(rate >= 0 && rate <= 100);
    const badDays = !(days >= 1 && days <= LONGEST);
    mark($("opening"), badOpening);
    mark($("rate"), badRate);
    mark($("from"), badDays);
    mark($("to"), badDays);
    say("opening-error", badOpening ? "Enter a balance from ₦0 to ₦1,000,000,000." : "");
    say("rate-error", badRate ? "Enter a rate from 0 to 100." : "");
    say("to-error", !badDays ? "" : days > LONGEST ? "Choose a period of one year or less." : "Choose a first day, and a last day that isn’t before it.");
    say("moves-error", "");

    const moves = [];
    let badMove = false;
    for (const { parts } of rows) {
      const empty = !parts.when.value && !parts.much.value.trim();
      const date = day(parts.when.value);
      const amount = number(parts.much.value);
      const badDate = !empty && !(date && (badDays || (date >= start && date <= end)));
      const badAmount = !empty && !(amount > 0 && amount <= 1e9);
      mark(parts.when, badDate);
      mark(parts.much, badAmount);
      parts.error.textContent = badDate ? "Choose a date from the first day to the last day." : badAmount ? "Enter an amount up to ₦1,000,000,000." : "";
      parts.error.hidden = !badDate && !badAmount;
      if (badDate || badAmount) badMove = true;
      else if (!empty) moves.push({ date, amount: parts.type.value === "out" ? -amount : amount });
    }
    if (badOpening || badRate || badDays || badMove) return finish(false);

    const q = savings({ opening, yearlyRate: rate, start, end, moves });
    if (q.below) {
      say("moves-error", `On ${show(q.below)}, more is taken out than the member has. Check the amounts and dates.`);
      return finish(false);
    }

    finish(true);
    $("chosen").textContent = naira(q[method].interest);
    $("methods").replaceChildren(
      ...Object.keys(NAMES).map((m) =>
        make(
          "div",
          { className: m === method ? "is-chosen" : "" },
          make("dt", { textContent: `${NAMES[m]}: ${naira(q[m].balance)}` }),
          make("dd", { textContent: naira(q[m].interest) }),
        ),
      ),
    );
    $("spans").replaceChildren(
      ...q.spans.map((s) => make("tr", {}, ...[show(s.from), show(s.to), String(s.days), naira(s.balance)].map((textContent) => make("td", { textContent })))),
    );
    const text = [
      `Savings interest: ${naira(q[method].interest)}`,
      `${show(start)} to ${show(end)} (${days} ${days === 1 ? "day" : "days"}) at ${rate}% a year`,
      ...Object.keys(NAMES).map((m) => `${NAMES[m]} ${naira(q[m].balance)}: ${naira(q[m].interest)}${m === method ? " (our method)" : ""}`),
      "An estimate.",
      "https://coopcirclehq.com/tools/savings-interest-calculator/",
    ].join("\n");
    $("share").href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  commas($("opening"));
  $("add").addEventListener("click", () => {
    addMove().parts.type.focus();
    update();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  $("print").addEventListener("click", () => window.print());
  // The example in the blog post.
  addMove("in", "2026-11-16", "100,000");
  update();
})();
