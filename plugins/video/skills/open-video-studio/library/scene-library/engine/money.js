// Sums about money for the explainers, and a short way to write an amount. Compound interest is worked out month by month for savings, and once a year for prices.
/** The end value of an amount put in at the start of every month. */
export const sip = (monthly, rate, years) => { const i = rate / 1200, n = Math.max(0, years * 12); return i ? monthly * (((1 + i) ** n - 1) / i) * (1 + i) : monthly * n; };
/** The end value of one amount, with interest added every month. */
export const grow = (once, rate, years) => once * (1 + rate / 1200) ** (Math.max(0, years) * 12);
/** A price after some years, when prices rise by rate percent a year. */
export const inflate = (price, rate, years) => price * (1 + rate / 100) ** years;
/** A loan with equal payments every month: the payment, the interest in the first one, all interest, and both parts for each year. */
export const emiOf = (loan, rate, years) => {
  const i = rate / 1200, n = Math.round(years * 12), emi = i ? (loan * i * (1 + i) ** n) / ((1 + i) ** n - 1) : loan / n, list = []; let left = loan, all = 0; for (let y = 0; y < Math.ceil(n / 12); y++) { let interest = 0, principal = 0; for (let m = 0; m < 12 && y * 12 + m < n; m++) { const part = left * i; interest += part; principal += emi - part; left -= emi - part; } all += interest; list.push({ interest, principal }); }
  return { emi, first: loan * i, interest: all, years: list };
};
const trim = (n, d) => Number(n.toFixed(d)).toLocaleString("en-IN", { maximumFractionDigits: d }), near = (n) => (n < 10 ? 2 : n < 100 ? 1 : 0);
/** 4995740 as "₹50 lakh" for rupees, and as "$5 million" for other money. */
export const short = (n, unit = "₹", language = "en") => { const hi = language === "hi", v = Math.abs(n), sign = n < 0 ? "−" : "", [size, word] = unit === "₹" ? (v >= 9995000 ? [1e7, hi ? "करोड़" : "crore"] : v >= 99950 ? [1e5, hi ? "लाख" : "lakh"] : [1, ""]) : v >= 999500000 ? [1e9, "billion"] : v >= 999500 ? [1e6, "million"] : [1, ""]; return `${sign}${unit}${size === 1 ? trim(v, v < 20 && v % 1 ? 1 : 0) : `${trim(v / size, near(v / size))} ${word}`}`; };
/** The same amount as words for a voice: "50 lakh rupees". */
export const spoken = (n, unit = "₹", language = "en") => { const hi = language === "hi", text = short(n, unit, language).replace(unit, ""), name = { "₹": hi ? "रुपये" : "rupees", $: hi ? "डॉलर" : "dollars", "€": "euros", "£": "pounds" }[unit]; return name ? `${text} ${name}` : short(n, unit, language); };
/** What {{sum(a, b, c)}} in a template may be. The words in brackets are numbers or keys of inputs. */
export const SUMS = {
  sip: (m, r, y) => sip(m, r, y), sipin: (m, r, y) => m * 12 * y, sipgain: (m, r, y) => sip(m, r, y) - m * 12 * y, grow: (a, r, y) => grow(a, r, y), inflate: (a, r, y) => inflate(a, r, y), emi: (l, r, y) => emiOf(l, r, y).emi, firstinterest: (l, r) => (l * r) / 1200, interest: (l, r, y) => emiOf(l, r, y).interest, total: (l, r, y) => emiOf(l, r, y).interest + l, per: (price, times) => price / Math.max(1, times), say: (n) => n, show: (n) => n,
};
