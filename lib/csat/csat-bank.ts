import csatQuestionsJson from "@/data/csat-questions.json";

/**
 * WHYNOTUPSC — CSAT Paper-II Question Bank (100 distinct, verified original questions)
 * Loaded from data/csat-questions.json: 50 Quant · 30 Logical Reasoning · 20 Reading Comprehension (10 passages × 2 Qs).
 */

export interface CSATQuestionItem {
  id: string;
  year: number;
  category: "Quant" | "Reasoning" | "Comprehension";
  subtopic: string;
  difficulty: "CSAT Benchmark" | "Moderate" | "Hard";
  passage?: string;
  question: string;
  options: { id: "A" | "B" | "C" | "D"; text: string }[];
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
  trapInsight: string;
  formulaTrick: string;
}

export interface CSATFormulaSection {
  title: string;
  category: "Quant" | "Reasoning" | "Comprehension";
  rules: string[];
}

export const CSAT_FORMULA_HANDBOOK: CSATFormulaSection[] = [
  {
    title: "1. Unit Digit Cyclicity & Trailing Zeros",
    category: "Quant",
    rules: [
      "Cycle of 4: digits [2, 3, 7, 8] — divide exponent by 4; remainder 0 means power 4.",
      "Cycle of 2: 4^odd = 4, 4^even = 6; 9^odd = 9, 9^even = 1.",
      "Cycle of 1: digits [0, 1, 5, 6] keep the same unit digit for every positive power.",
      "Trailing zeros in n! = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …",
    ],
  },
  {
    title: "2. Remainders, Divisibility & Factor Counts",
    category: "Quant",
    rules: [
      "Fermat's Little Theorem: if p is prime and gcd(a, p) = 1, then a^(p−1) ≡ 1 (mod p).",
      "a^n + b^n is always divisible by (a + b) when n is odd.",
      "Divisibility by 11: difference between alternating digit sums is 0 or a multiple of 11.",
      "If N = p^a · q^b · r^c, total positive factors = (a + 1)(b + 1)(c + 1); a × b = HCF × LCM.",
    ],
  },
  {
    title: "3. Percentages, Profit-Loss & Fraction Equivalents",
    category: "Quant",
    rules: [
      "1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%, 1/12 = 8.33%.",
      "Price up by R% ⇒ consumption down by [R / (100 + R)] × 100% to keep spend unchanged.",
      "Equal successive +x% and −x% ALWAYS yields a net change of −(x² / 100)%.",
      "Markup m% then discount d% ⇒ net profit % = m − d − (md / 100).",
    ],
  },
  {
    title: "4. Time, Work, Pipes & Efficiency",
    category: "Quant",
    rules: [
      "Use LCM of days as total work to eliminate fraction errors.",
      "Two workers: combined time = (a × b) / (a + b).",
      "Man-days rule: M1 × D1 × H1 / W1 = M2 × D2 × H2 / W2.",
      "Pipes: give filling pipes + rate and emptying pipes − rate.",
    ],
  },
  {
    title: "5. Speed, Time, Distance, Trains & Boats",
    category: "Quant",
    rules: [
      "Convert km/h → m/s by multiplying with 5/18; m/s → km/h by 18/5.",
      "Equal-distance round trip average speed = 2xy / (x + y).",
      "Opposite direction crossing: t = (L1 + L2) / (v1 + v2). Same direction: divide by |v1 − v2|.",
      "Boats: downstream = b + s; upstream = b − s; circular start-point meetup = LCM of lap times.",
    ],
  },
  {
    title: "6. Permutations, Combinations & Probability",
    category: "Quant",
    rules: [
      "Arrangements with repeats: n! / (p! q! …). Handshakes among n people = n(n − 1) / 2.",
      "'At least k' problems: sum all cases ≥ k or subtract complement (1 − none).",
      "Fill constrained positions first (e.g., even units digit or zero cannot lead).",
      "Without replacement reduces both favorable count and total pool after each draw.",
    ],
  },
  {
    title: "7. Averages, Alligation, SI/CI & Mensuration",
    category: "Quant",
    rules: [
      "Alligation ratio for mean M between cheaper L and dearer H: (H − M) : (M − L).",
      "Repeated milk-water replacement: remaining = V × (1 − x/V)^n.",
      "2-year CI − SI = P × (R / 100)². Sum doubles at SI in T = 100 / R years.",
      "Cube cutting: (R / r)³ small cubes. Linear scale +x% ⇒ area changes by 2x + x²/100%.",
    ],
  },
  {
    title: "8. Clocks & Calendars Shortcuts",
    category: "Reasoning",
    rules: [
      "Angle between clock hands: θ = |30H − (11/2)M| (take min(θ, 360° − θ)).",
      "Hands coincide (0°) 22×/day; opposite (180°) 22×/day; perpendicular (90°) 44×/day.",
      "Odd days: ordinary year = 1, leap year = 2; 100y = 5, 200y = 3, 300y = 1, 400y = 0.",
      "Century year is a leap year ONLY if divisible by 400 (e.g., 2000 yes, 1900 no).",
    ],
  },
  {
    title: "9. Syllogisms, Ranking & Puzzles",
    category: "Reasoning",
    rules: [
      "Converse of 'Some A are B' is valid; converse of 'All A are B' is NOT guaranteed.",
      "Some A∩B + No B∩C ⇒ 'Some A are not C' always holds.",
      "Row ranking: Total = Left + Right − 1. Venn 2-set: |A ∪ B| = |A| + |B| − |A ∩ B|.",
      "Pigeonhole Principle: k colours require k + 1 picks to guarantee one matching pair.",
    ],
  },
  {
    title: "10. Reading Comprehension Elimination Rules",
    category: "Comprehension",
    rules: [
      "Extreme word trap: reject 'never, always, solely, completely, permanently, exclusively'.",
      "Assumption negation test: if negating the option breaks the author's claim, it is valid.",
      "Out-of-scope rule: reject statements that are factually true outside the passage but unsupported inside it.",
      "Track contrast pivots ('yet', 'however', 'rather than') — they usually carry the main inference.",
    ],
  },
];

const STATIC_CSAT_BANK = csatQuestionsJson as CSATQuestionItem[];

/**
 * Returns the complete verified 100-question CSAT Paper-II bank.
 */
export function getCompleteCSATQuestionBank(): CSATQuestionItem[] {
  return [...STATIC_CSAT_BANK];
}

/**
 * Samples N random unique questions from the CSAT bank.
 */
export function getRandomCSATDrill(count: number = 25, category?: string): CSATQuestionItem[] {
  let pool = getCompleteCSATQuestionBank();
  if (category && category !== "ALL") {
    pool = pool.filter((q) => q.category.toUpperCase() === category.toUpperCase());
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
