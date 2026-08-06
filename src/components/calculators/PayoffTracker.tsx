"use client";

import { useEffect, useRef, useState } from "react";
import { trackCalculatorCompleted, trackCalculatorStarted } from "@/lib/analytics";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/FormField";

const STORAGE_KEY = "debthydra-payoff-tracker-v1";

const MILESTONES: Record<number, string> = {
  25: "One quarter down — 75 tiles to go.",
  50: "Halfway there. Keep going.",
  75: "75% paid off. The finish line is close.",
  100: "Debt free. You did it.",
};

const THEMES = {
  teal: {
    label: "Teal",
    tile: "bg-teal-500 border-teal-600",
    bar: "bg-teal-500",
    text: "text-teal-700",
    bg: "bg-teal-50",
    border: "border-teal-200",
  },
  amber: {
    label: "Amber",
    tile: "bg-amber-500 border-amber-600",
    bar: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  purple: {
    label: "Purple",
    tile: "bg-purple-500 border-purple-600",
    bar: "bg-purple-500",
    text: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-200",
  },
  rose: {
    label: "Rose",
    tile: "bg-rose-500 border-rose-600",
    bar: "bg-rose-500",
    text: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
  },
  emerald: {
    label: "Emerald",
    tile: "bg-emerald-500 border-emerald-600",
    bar: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
} as const;

type ThemeKey = keyof typeof THEMES;

interface StoredState {
  label: string;
  total: number;
  theme: ThemeKey;
  paid: number[];
}

function formatCurrency(value: number) {
  return `$${Math.round(value).toLocaleString()}`;
}

export default function PayoffTracker() {
  const [label, setLabel] = useState("Total debt");
  const [total, setTotal] = useState(30000);
  const [theme, setTheme] = useState<ThemeKey>("teal");
  const [paid, setPaid] = useState<Set<number>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasTrackedStart = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StoredState = JSON.parse(raw);
        if (parsed.label) setLabel(parsed.label);
        if (parsed.total) setTotal(parsed.total);
        if (parsed.theme && THEMES[parsed.theme]) setTheme(parsed.theme);
        if (Array.isArray(parsed.paid)) setPaid(new Set(parsed.paid));
      }
    } catch {
      // ignore corrupted storage
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      const toStore: StoredState = { label, total, theme, paid: [...paid] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // storage unavailable (private mode, quota) — fail silently
    }
  }, [label, total, theme, paid, loaded]);

  function toggleTile(tile: number) {
    if (!hasTrackedStart.current) {
      hasTrackedStart.current = true;
      trackCalculatorStarted("payoff_tracker");
    }
    setPaid((prev) => {
      const next = new Set(prev);
      if (next.has(tile)) {
        next.delete(tile);
      } else {
        next.add(tile);
        if (next.size === 100) {
          trackCalculatorCompleted("payoff_tracker", { debtCount: 100 });
        }
      }
      return next;
    });
  }

  function handleReset() {
    if (!resetArmed) {
      setResetArmed(true);
      resetTimer.current = setTimeout(() => setResetArmed(false), 3000);
      return;
    }
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setResetArmed(false);
    setPaid(new Set());
  }

  const t = THEMES[theme];
  const percent = paid.size;
  const perTile = total / 100;
  const paidAmount = perTile * percent;
  const remaining = total - paidAmount;
  const milestoneMessage = MILESTONES[percent];

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-5">Tracker Settings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField
            label="Debt name"
            value={label}
            onChange={(e) => setLabel(e.target.value || "Total debt")}
          />
          <FormField
            label="Total amount"
            prefix="$"
            type="number"
            min={100}
            step={100}
            value={total}
            onChange={(e) => setTotal(Math.max(100, parseFloat(e.target.value) || 0))}
          />
          <div className="flex flex-col gap-1">
            <label htmlFor="tracker-color" className="text-sm font-medium text-gray-700">
              Color
            </label>
            <select
              id="tracker-color"
              value={theme}
              onChange={(e) => setTheme(e.target.value as ThemeKey)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            >
              {Object.entries(THEMES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="text-center">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Paid off</p>
            <p className={`text-2xl font-bold ${t.text}`}>{formatCurrency(paidAmount)}</p>
          </div>
          <div className={`text-center rounded-lg border ${t.border} ${t.bg} py-1`}>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Complete</p>
            <p className={`text-2xl font-bold ${t.text}`}>{percent}%</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Remaining</p>
            <p className="text-2xl font-bold text-gray-800">{formatCurrency(remaining)}</p>
          </div>
        </div>

        <div
          className="h-2.5 w-full rounded-full bg-gray-100 overflow-hidden mb-6"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label} payoff progress`}
        >
          <div
            className={`h-full rounded-full ${t.bar} transition-all duration-300`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {milestoneMessage && (
          <div
            className={`mb-5 text-center rounded-lg border ${t.border} ${t.bg} ${t.text} text-sm font-semibold py-2 px-4`}
          >
            {milestoneMessage}
          </div>
        )}

        <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
          {Array.from({ length: 100 }, (_, i) => i + 1).map((tile) => {
            const isPaid = paid.has(tile);
            const isMilestone = tile === 25 || tile === 50 || tile === 75 || tile === 100;
            return (
              <button
                key={tile}
                type="button"
                aria-pressed={isPaid}
                aria-label={`Tile ${tile}, ${formatCurrency(perTile)}${isPaid ? ", paid" : ""}`}
                title={`${formatCurrency(perTile * tile)} total paid at tile ${tile}`}
                onClick={() => toggleTile(tile)}
                className={`relative aspect-square rounded-md border text-[10px] font-mono flex items-center justify-center transition-transform hover:scale-110 ${
                  isPaid
                    ? `${t.tile} text-white`
                    : "bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300"
                }`}
              >
                {tile}
                {isMilestone && (
                  <span
                    className={`absolute bottom-0.5 right-0.5 w-1 h-1 rounded-full ${
                      isPaid ? "bg-white/60" : "bg-gray-300"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-gray-400">Each tile = {formatCurrency(perTile)}</p>
          <button
            type="button"
            onClick={handleReset}
            className={`text-xs underline underline-offset-2 ${
              resetArmed ? "text-red-600 font-medium" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {resetArmed ? "Click again to confirm" : "Reset progress"}
          </button>
        </div>
      </Card>
    </div>
  );
}
