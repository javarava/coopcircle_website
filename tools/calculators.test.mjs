// The calculators' sums (src/assets/js/tool-math.js). The loan figures are the
// app's own, from supabase/tests/database/loan_products.test.sql in the
// coopcircle repo: if one changes there, change it here and in tool-math.js.
import assert from "node:assert/strict";
import "../src/assets/js/tool-math.js";

const { loan, dividend, savings, number, naira, round2 } = globalThis.CoopTools;
const on = (d) => new Date(`${d}T00:00:00Z`);
const iso = (d) => d.toISOString().slice(0, 10);
const make = (amount, yearlyRate, method, frequency, period, start = "2025-01-15") =>
  loan({ amount, yearlyRate, method, frequency, period, start: on(start) });

let q = make(120000, 12, "flat", "monthly", 12);
assert.equal(q.interest, 14400);
assert.ok(q.rows.every((r) => r.total === 11200));
assert.equal(iso(q.rows[0].due), "2025-02-15");
assert.equal(iso(q.rows[11].due), "2026-01-15");

q = make(100000, 12, "reducing_balance", "monthly", 12);
assert.deepEqual([q.rows[0].repaid, q.rows[0].interest, q.rows[11].repaid, q.rows[11].interest], [7884.88, 1000, 8796.88, 87.97]);
assert.equal(q.interest, 6618.53);
assert.equal(q.rows[11].owed, 0);

q = make(100000, 24, "upfront", "monthly", 6);
assert.deepEqual([q.interest, q.received, q.repay, q.rows[0].total, q.rows[5].total], [12000, 88000, 100000, 16666.67, 16666.65]);

q = make(300000, 24, "flat", "one_off", 3, "2025-01-10");
assert.deepEqual([q.rows.length, iso(q.rows[0].due), q.rows[0].total], [1, "2025-04-10", 318000]);

q = make(52000, 10, "flat", "weekly", 52, "2025-01-06");
assert.deepEqual([q.rows.length, q.rows[0].total], [52, 1100]);

assert.deepEqual(make(30000, 12, "flat", "monthly", 3, "2025-01-31").rows.map((r) => iso(r.due)), ["2025-02-28", "2025-03-31", "2025-04-30"]);
assert.equal(make(36500, 0, "reducing_balance", "daily", 3).interest, 0);

// The example on the loan calculator's page: ₦100,000 at 12% a year, 12 months.
assert.deepEqual([make(100000, 12, "flat", "monthly", 12).interest, make(100000, 12, "flat", "monthly", 12).rows[0].total], [12000, 9333.33]);
assert.deepEqual([make(100000, 12, "upfront", "monthly", 12).received, make(100000, 12, "upfront", "monthly", 12).rows[0].total], [88000, 8333.33]);

// Savings interest: the app's own cases (savings_interest.test.sql), 5% a year.
const nov = (opening, ...moves) => {
  const q = savings({ opening, yearlyRate: 5, start: on("2025-11-01"), end: on("2025-11-30"), moves: moves.map(([d, amount]) => ({ date: on(d), amount })) });
  return [q.average.interest, q.lowest.interest, q.closing.interest];
};
assert.deepEqual(nov(100000, ["2025-11-16", 100000]), [616.43, 410.95, 821.91]); // Ada, and the blog post
assert.deepEqual(nov(80000, ["2025-11-10", -80000], ["2025-11-20", 80000]), [219.17, 0, 328.76]); // Bola
assert.deepEqual(nov(0, ["2025-11-30", 30000]), [4.1, 0, 123.28]); // Emeka
assert.deepEqual(nov(0, ["2025-11-05", 10000]).slice(0, 1), [35.61]); // Gbenga
const spent = savings({ opening: 100, yearlyRate: 5, start: on("2025-11-01"), end: on("2025-11-30"), moves: [{ date: on("2025-11-03"), amount: -200 }] });
assert.equal(iso(spent.below), "2025-11-03");

assert.equal(dividend(250000, 10), 25000);
assert.equal(dividend(1033.33, 2.5), 25.83);
assert.equal(round2(1.005), 1.01);
assert.equal(number("₦1,250,000.50"), 1250000.5);
assert.ok(Number.isNaN(number("ten")) && Number.isNaN(number("")) && Number.isNaN(number("-5")));
assert.equal(naira(1250000.5), "₦1,250,000.50");
console.log("ok calculators: the same figures as the app");
