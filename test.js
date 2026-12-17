// Run: node test.js
const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const script = html.match(/^<script>\n([\s\S]*?)<\/script>/m)[1];
const sandbox = { module: { exports: {} }, URLSearchParams, console };
vm.runInNewContext(script, sandbox);
const P = sandbox.module.exports;

let passed = 0;
function t(name, fn) { fn(); passed++; console.log("ok -", name); }
const d = (s) => P.parseISO(s);
const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;

t("online: log book window is +28 to +42 days", () => {
  const p = P.computePlan("2026-12-17", "online", "", d("2026-12-17"));
  assert.strictEqual(iso(p.docsFrom), "2027-01-14");
  assert.strictEqual(iso(p.docsBy), "2027-01-28");
  assert.strictEqual(iso(p.safeCollection), "2027-01-28");
  assert.strictEqual(p.method, "online");
});

t("estimated expiry is 10 years on; renewal opens 28 days before", () => {
  const p = P.computePlan("2026-12-17", "online", "", d("2026-12-17"));
  assert.strictEqual(iso(p.expiry), "2036-12-17");
  assert.strictEqual(iso(p.renewOpens), "2036-11-19");
  assert.strictEqual(p.expiryEstimated, true);
});

t("uses the V778 expiry date when given", () => {
  const p = P.computePlan("2026-12-17", "online", "2036-12-20", d("2026-12-17"));
  assert.strictEqual(iso(p.expiry), "2036-12-20");
  assert.strictEqual(iso(p.renewOpens), "2036-11-22");
  assert.strictEqual(p.expiryEstimated, false);
});

t("29 Feb application rolls expiry to 28 Feb", () => {
  const p = P.computePlan("2028-02-29", "online", "", d("2028-02-29"));
  assert.strictEqual(iso(p.expiry), "2038-02-28");
});

t("crosses the clocks-change dates without slipping a day", () => {
  const p = P.computePlan("2027-03-20", "online", "", d("2027-03-20"));
  assert.strictEqual(iso(p.docsFrom), "2027-04-17");
  const q = P.computePlan("2027-10-20", "online", "", d("2027-10-20"));
  assert.strictEqual(iso(q.docsBy), "2027-12-01");
});

t("flags overdue when more than 6 weeks have passed", () => {
  const p = P.computePlan("2026-10-01", "online", "", d("2026-12-17"));
  assert.strictEqual(p.overdue, true);
  const q = P.computePlan("2026-12-01", "online", "", d("2026-12-17"));
  assert.strictEqual(q.overdue, false);
});

t("future application date is marked as future", () => {
  assert.strictEqual(P.computePlan("2027-01-10", "online", "", d("2026-12-17")).isFuture, true);
  assert.strictEqual(P.computePlan("2026-12-17", "online", "", d("2026-12-17")).isFuture, false);
});

t("post method is carried through", () => {
  assert.strictEqual(P.computePlan("2026-12-17", "post", "", d("2026-12-17")).method, "post");
});

t("rejects bad input", () => {
  assert.ok(P.computePlan("", "online", "").error);
  assert.ok(P.computePlan("2026-02-30", "online", "").error);
  assert.ok(P.computePlan("2026-12-17", "online", "2026-12-01").error);
  assert.ok(P.computePlan("2026-12-17", "online", "nonsense").error);
});

t("ICS file is valid-looking with 3 all-day events and CRLF endings", () => {
  const p = P.computePlan("2026-12-17", "online", "", d("2026-12-17"));
  const ics = P.buildICS(p, "https://www.scrapcarcomparison.co.uk/");
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.trim().endsWith("END:VCALENDAR"));
  assert.strictEqual((ics.match(/BEGIN:VEVENT/g) || []).length, 3);
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20270128"));
  assert.ok(ics.includes("DTEND;VALUE=DATE:20270129"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20361119"));
  assert.ok(!/[^\r]\n/.test(ics), "all line breaks are CRLF");
  assert.ok(ics.includes("\\,"), "commas escaped");
});

t("Google Calendar link has the right all-day dates", () => {
  const url = P.googleCalUrl(d("2027-01-28"), "Test", "Body");
  assert.ok(url.includes("dates=20270128%2F20270129"));
});

t("rendered HTML includes the key date and escapes text", () => {
  const p = P.computePlan("2026-12-17", "online", "", d("2026-12-17"));
  const html = P.renderPlan(p, "https://x.test/?a=1&b=2");
  assert.ok(html.includes("Earliest likely date to book collection"));
  assert.ok(html.includes("28 January 2027"));
  assert.ok(html.includes("a=1&amp;b=2"));
});

console.log(`\n${passed} tests passed`);
