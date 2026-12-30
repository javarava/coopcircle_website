// /tools/dividend-calculator/: a member's dividend from up to six balances,
// each at its own kobo for every ₦1 (tool-math.js). Nothing is sent anywhere.
(() => {
  const { dividend, naira, number, round2 } = window.CoopTools;
  const $ = (id) => document.getElementById(id);
  const form = $("dividend-form");
  if (!form) return;
  const MOST = 6;
  const NAMES = ["Savings", "Shares", "Contributions"];
  let made = 0;

  function field(id, label, value, mode) {
    const wrap = document.createElement("div");
    const l = Object.assign(document.createElement("label"), { className: "form-label", htmlFor: id, textContent: label });
    const input = Object.assign(document.createElement("input"), { className: "form-control", id, value, autocomplete: "off" });
    if (mode) input.inputMode = mode;
    wrap.append(l, input);
    return [wrap, input];
  }

  function addLine(balance = "", kobo = "") {
    const k = made++;
    const line = Object.assign(document.createElement("fieldset"), { className: "tool-line" });
    const legend = Object.assign(document.createElement("legend"), { className: "visually-hidden", textContent: `Balance ${k + 1}` });
    const [nameWrap, name] = field(`name-${k}`, "What it is", NAMES[k] || `Balance ${k + 1}`);
    const [balanceWrap, balanceInput] = field(`balance-${k}`, "Balance (₦)", balance, "decimal");
    const [koboWrap, koboInput] = field(`kobo-${k}`, "Kobo for every ₦1", kobo, "decimal");
    name.maxLength = 40;
    const pair = Object.assign(document.createElement("div"), { className: "tool-pair mt-2" });
    pair.append(balanceWrap, koboWrap);
    const error = Object.assign(document.createElement("p"), { className: "tool-error", id: `line-error-${k}`, hidden: true });
    balanceInput.setAttribute("aria-describedby", error.id);
    koboInput.setAttribute("aria-describedby", error.id);
    line.append(legend, nameWrap, pair, error);
    if (k > 0) {
      const remove = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-link btn-sm px-0", textContent: "Remove" });
      remove.addEventListener("click", () => {
        line.remove();
        update();
        $("add").focus();
      });
      line.append(remove);
    }
    balanceInput.addEventListener("blur", () => {
      const n = number(balanceInput.value);
      if (n > 0) balanceInput.value = n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
    });
    line.parts = { name, balance: balanceInput, kobo: koboInput, error };
    $("lines").append(line);
    return line;
  }

  function mark(input, bad) {
    input.classList.toggle("is-invalid", bad);
    if (bad) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function update() {
    const lines = [...$("lines").children];
    $("add").hidden = lines.length >= MOST;
    let ok = true;
    const done = [];
    for (const { parts } of lines) {
      const empty = !parts.balance.value.trim() && !parts.kobo.value.trim();
      const balance = number(parts.balance.value);
      const kobo = number(parts.kobo.value);
      const badBalance = !empty && !(balance >= 0 && balance <= 1e9);
      const badKobo = !empty && !(kobo > 0 && kobo <= 100);
      mark(parts.balance, badBalance);
      mark(parts.kobo, badKobo);
      parts.error.textContent = badBalance ? "Enter a balance up to ₦1,000,000,000." : badKobo ? "Enter the kobo: more than 0, up to 100." : "";
      parts.error.hidden = !badBalance && !badKobo;
      if (badBalance || badKobo) ok = false;
      else if (!empty) done.push({ name: parts.name.value.trim() || "Balance", balance, kobo, amount: dividend(balance, kobo) });
    }
    const ready = ok && done.length > 0;
    const total = round2(done.reduce((t, d) => t + d.amount, 0));
    $("total").textContent = ready ? naira(total) : "–";
    $("parts").replaceChildren(
      ...(ready ? done : []).map((d) => {
        const row = document.createElement("div");
        row.append(
          Object.assign(document.createElement("dt"), { textContent: `${d.name}: ${naira(d.balance)} at ${d.kobo} kobo` }),
          Object.assign(document.createElement("dd"), { textContent: naira(d.amount) }),
        );
        return row;
      }),
    );
    $("share").classList.toggle("disabled", !ready);
    $("print").disabled = !ready;
    if (!ready) {
      $("share").removeAttribute("href");
      $("share").setAttribute("aria-disabled", "true");
      return;
    }
    $("share").removeAttribute("aria-disabled");
    const text = [
      `Dividend: ${naira(total)}`,
      ...done.map((d) => `${d.name}: ${naira(d.balance)} at ${d.kobo} kobo for every ₦1 = ${naira(d.amount)}`),
      "An estimate.",
      "https://coopcirclehq.com/tools/dividend-calculator/",
    ].join("\n");
    $("share").href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  $("add").addEventListener("click", () => {
    addLine().parts.balance.focus();
    update();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", update);
  $("print").addEventListener("click", () => window.print());
  addLine("250,000", "10");
  update();
})();
