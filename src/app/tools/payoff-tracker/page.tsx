import type { Metadata } from "next";
import PayoffTracker from "@/components/calculators/PayoffTracker";
import CalculatorIntro from "@/components/tools/CalculatorIntro";
import Card from "@/components/ui/Card";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { calculatorSchema } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Debt Payoff Tracker - Visual 1% Progress Tracker | DebtHydra",
  description:
    "Track your debt payoff visually, 1% at a time. Click a tile every time you pay off another percent and watch your progress bar fill in. Saves privately in your browser.",
  alternates: { canonical: "/tools/payoff-tracker" },
};

const FAQS = [
  {
    question: "Where is my progress saved?",
    answer:
      "Everything is stored in your browser's local storage — nothing is sent to a server. Your progress stays private to your device and browser, and it'll still be there next time you visit as long as you don't clear your browsing data.",
  },
  {
    question: "Why 100 tiles instead of tracking each debt separately?",
    answer:
      "Breaking a large balance into 100 equal 1% chunks turns an abstract number into something you can see filling in. It works especially well for a single big balance — like a $30,000 loan where each tile is $300 — because progress feels tangible instead of distant.",
  },
  {
    question: "Can I use this for more than one debt?",
    answer:
      "The tracker holds one balance at a time, but you can rename it and change the total whenever you want. Many people use it for their single largest or most motivating debt, and use the Snowball or Avalanche calculators for full multi-debt planning.",
  },
  {
    question: "What happens if I clear my browser data?",
    answer:
      "Your tile progress will reset, since it only lives in local storage on this device. There's currently no account or cloud sync — this is intentionally a private, no-signup tool.",
  },
];

export default function PayoffTrackerPage() {
  return (
    <>
      <JsonLd
        data={calculatorSchema({
          name: "Debt Payoff Tracker",
          description:
            "Free visual debt payoff tracker. Click a tile for every 1% you pay off and watch your progress bar fill in as you go.",
          url: "/tools/payoff-tracker",
          faqs: FAQS,
        })}
      />

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-4">
          <p className="text-sm text-teal-600 font-medium mb-1">
            <Link href="/tools" className="hover:underline">
              ← All Calculators
            </Link>
          </p>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700 mb-3">
            Visual motivation
          </p>
        </div>

        <CalculatorIntro
          eyebrow="Debt Payoff Tracker"
          title="Watch your balance disappear, one percent at a time."
          description="Set your total, then click a tile every time you knock out another 1%. No math required — just a visual, satisfying way to see your progress add up."
          bestFor="staying motivated on a single big balance"
          highlights={["100 clickable tiles", "Private, browser-only", "Custom colors"]}
          asideTitle="How it works"
          asideBody={
            <>
              Enter your debt name, total amount, and pick a color. Each tile represents 1% of
              that total. Click a tile after every payment that clears another percent — the
              progress bar and stats update automatically.
            </>
          }
        />

        <PayoffTracker />

        <div className="mt-10 space-y-5">
          <Card padding="lg">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Why Visual Progress Tracking Works
            </h2>
            <div className="prose text-sm">
              <p>
                A $30,000 balance can feel impossible to make a dent in. But $300 — one tile — is
                a single payment. Breaking a large debt into 100 equal, clickable chunks turns an
                overwhelming number into a series of small, achievable wins you can actually see
                stacking up.
              </p>
              <p>
                This is the same psychology behind habit trackers and savings goal charts:
                visible progress keeps people going far longer than a number alone. Pair it with
                the{" "}
                <Link href="/tools/debt-snowball-calculator" className="text-teal-600 hover:underline">
                  Debt Snowball
                </Link>{" "}
                or{" "}
                <Link href="/tools/debt-avalanche-calculator" className="text-teal-600 hover:underline">
                  Debt Avalanche
                </Link>{" "}
                calculator for the full payoff plan, and use the tracker to stay motivated along
                the way.
              </p>
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {FAQS.map((faq) => (
                <div key={faq.question} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <h3 className="font-semibold text-gray-800 mb-1 text-sm">{faq.question}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
