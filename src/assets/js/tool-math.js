// The sums behind the calculators at /tools/. The loan schedule follows the
// app's own (private.loan_schedule, loan_flat_interest and loan_split in the
// coopcircle repo), so a society sees the same figures in both. Change them
// together. A plain script, so its URL gets a version like the others; tests
// (tools/calculators.test.mjs) load it too.
(() => {
  // Half a kobo rounds up, as in the database. The small extra makes up for
  // decimals a computer can't hold exactly (1.005 is stored as 1.00499…).
  const round2 = (n) => {
    const kobo = Math.abs(n) * 100;
    return (Math.sign(n) * Math.floor(kobo + 0.5 + Math.max(kobo, 1) * 1e-12)) / 100 || 0;
  };

  const PER_YEAR = { daily: 365, weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, one_off: 12 };

  // The kth of n equal parts; the last one takes the rounding.
  const split = (total, n, k) => {
    const part = round2(total / n);
    return k < n ? part : round2(total - part * (n - 1));
  };

  // One period's interest on what's still owed, with the rate kept to 20
  // decimal places as the database keeps it: on an exact half kobo, that
  // decides which way it rounds.
  const periodRate = (yearlyRate, frequency) => {
    const by = BigInt(PER_YEAR[frequency]) * 100000n;
    return (BigInt(Math.round(yearlyRate * 1000)) * 10n ** 20n + by / 2n) / by;
  };
  const interestOn = (owed, rate) =>
    Number((BigInt(Math.round(owed * 100)) * rate + 5n * 10n ** 19n) / 10n ** 20n) / 100;

  const day = (y, m, d) => new Date(Date.UTC(y, m, d));

  // Months are counted from the start date, so month ends stay month ends.
  function dueDate(start, frequency, k) {
    const [y, m, d] = [start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()];
    if (frequency === "daily") return day(y, m, d + k);
    if (frequency === "weekly") return day(y, m, d + 7 * k);
    if (frequency === "biweekly") return day(y, m, d + 14 * k);
    const months = m + (frequency === "quarterly" ? 3 * k : k);
    const last = day(y, months + 1, 0).getUTCDate();
    return day(y, months, Math.min(d, last));
  }

  /**
   * amount: naira. yearlyRate: % a year. method: flat, reducing_balance or
   * upfront. frequency: a key of PER_YEAR. period: how many repayments, or
   * months for one_off. start: a UTC Date.
   */
  function loan({ amount, yearlyRate, method, frequency, period, start }) {
    const oneOff = frequency === "one_off";
    const n = oneOff ? 1 : period;
    const i = yearlyRate / 100 / PER_YEAR[frequency];
    const rate = periodRate(yearlyRate, frequency);
    const reducing = method === "reducing_balance" && !oneOff;
    const flat = reducing ? 0 : round2((amount * yearlyRate * period) / 100 / PER_YEAR[frequency]);
    const payment = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));

    const rows = [];
    let owed = amount;
    for (let k = 1; k <= n; k++) {
      let interest;
      let repaid;
      if (reducing) {
        interest = interestOn(owed, rate);
        repaid = k === n ? owed : Math.min(round2(payment - interest), owed);
      } else {
        repaid = split(amount, n, k);
        interest = method === "upfront" ? 0 : split(flat, n, k);
      }
      owed = round2(owed - repaid);
      rows.push({ k, due: dueDate(start, frequency, oneOff ? period : k), repaid, interest, total: round2(repaid + interest), owed });
    }
    const upfront = method === "upfront" ? flat : 0;
    const interest = round2(upfront + rows.reduce((t, r) => t + r.interest, 0));
    return {
      rows,
      interest,
      upfront,
      received: round2(amount - upfront),
      repay: round2(rows.reduce((t, r) => t + r.total, 0)),
    };
  }

  // A member's dividend on one balance: so many kobo for every ₦1.
  const dividend = (balance, kobo) => round2((balance * kobo) / 100);

  /**
   * One member's savings interest for a period, as the app works it out
   * (private.savings_interest_rows): balance × rate ÷ 100 × days ÷ 365, on the
   * average, lowest or last of the day-end balances. Below a kobo is dropped
   * (the app carries it to the next period). moves: [{ date, amount }], money
   * taken out being negative. Dates are UTC, start and end included.
   * `below` is the first day the balance would be under zero, if any.
   */
  function savings({ opening, yearlyRate, start, end, moves }) {
    const DAY = 864e5;
    const days = Math.round((end - start) / DAY) + 1;
    const net = new Array(days).fill(0);
    for (const m of moves) net[Math.round((m.date - start) / DAY)] += Math.round(m.amount * 100);

    const spans = [];
    let owned = Math.round(opening * 100);
    let sum = 0;
    let lowest = Infinity;
    let below = null;
    for (let d = 0; d < days; d++) {
      owned += net[d];
      const date = new Date(start.getTime() + d * DAY);
      if (owned < 0 && !below) below = date;
      sum += owned;
      lowest = Math.min(lowest, owned);
      if (d === 0 || net[d] !== 0) spans.push({ from: date, to: date, days: 1, balance: owned / 100 });
      else Object.assign(spans[spans.length - 1], { to: date, days: spans[spans.length - 1].days + 1 });
    }
    // In whole numbers: `koboDays` is the balance in kobo × the days.
    const rate = BigInt(Math.round(yearlyRate * 10000));
    const interest = (koboDays) => Number((BigInt(koboDays) * rate) / 365000000n) / 100;
    return {
      days,
      spans,
      below,
      average: { balance: round2(sum / days / 100), interest: interest(sum) },
      lowest: { balance: lowest / 100, interest: interest(lowest * days) },
      closing: { balance: owned / 100, interest: interest(owned * days) },
    };
  }

  // "₦1,250,000.50"
  const naira = (n) =>
    `₦${n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // "1,250,000.50", "₦20 000" → a number, or NaN.
  const number = (text) => {
    const t = String(text).replace(/[₦,\s]/g, "");
    return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? Number(t) : NaN;
  };

  globalThis.CoopTools = { round2, loan, dividend, savings, naira, number, PER_YEAR };
})();
