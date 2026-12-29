import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import type {
  CompatibilityOutcome,
  Lang,
  SchemeCompatibilityResult,
} from "../../types";

interface CompatibilityCheckerPanelProps {
  result: SchemeCompatibilityResult;
  lang: Lang;
  onCompareConditions: () => void;
  onAskAiCompatibility: () => void;
  onClose?: () => void;
}

const LABELS: Record<
  Lang,
  {
    kicker: string;
    heading: string;
    simpleTitle: string;
    profileTitle: string;
    factorsTitle: string;
    checksTitle: string;
    viewRulesBtn: string;
    hideRulesBtn: string;
    compareCondBtn: string;
    askAiBtn: string;
    disclaimer: string;
    noExclusionText: string;
  }
> = {
  en: {
    kicker: "Can I Apply for Both?",
    heading: "Scheme Compatibility Check",
    simpleTitle: "In Simple Words",
    profileTitle: "Your Individual Scheme Eligibility (With Your Consent)",
    factorsTitle: "7-Point Compatibility Analysis",
    checksTitle: "What to Check Before Applying",
    viewRulesBtn: "View Official Rules",
    hideRulesBtn: "Hide Official Rules",
    compareCondBtn: "Compare Scheme Conditions",
    askAiBtn: "Ask AI About Compatibility",
    disclaimer:
      "Informational guidance based strictly on stored official scheme records. This is not an unconditional legal or eligibility guarantee — always confirm with the respective government departments.",
    noExclusionText: "No separate exclusions text recorded in the database. Check the official portal.",
  },
  hi: {
    kicker: "क्या मैं दोनों के लिए आवेदन कर सकता/सकती हूँ?",
    heading: "योजना अनुकूलता जाँच",
    simpleTitle: "सरल शब्दों में",
    profileTitle: "आपकी व्यक्तिगत योजना पात्रता (आपकी सहमति से)",
    factorsTitle: "7-बिंदु अनुकूलता विश्लेषण",
    checksTitle: "आवेदन से पहले क्या जाँचें",
    viewRulesBtn: "आधिकारिक नियम देखें",
    hideRulesBtn: "आधिकारिक नियम छिपाएँ",
    compareCondBtn: "योजना शर्तों की तुलना करें",
    askAiBtn: "अनुकूलता के बारे में AI से पूछें",
    disclaimer:
      "यह जानकारी केवल आधिकारिक योजना रिकॉर्ड पर आधारित है और यह कानूनी या अंतिम पात्रता की गारंटी नहीं है। कृपया संबंधित सरकारी विभागों से पुष्टि अवश्य करें।",
    noExclusionText: "डेटाबेस में अलग अपवाद पाठ उपलब्ध नहीं है। आधिकारिक पोर्टल जाँचें।",
  },
  bn: {
    kicker: "আমি কি উভয়ের জন্য আবেদন করতে পারি?",
    heading: "প্রকল্প সামঞ্জস্য যাচাই",
    simpleTitle: "সহজ ভাষায়",
    profileTitle: "আপনার ব্যক্তিগত প্রকল্প যোগ্যতা (আপনার সম্মতিতে)",
    factorsTitle: "৭-দফা সামঞ্জস্য বিশ্লেষণ",
    checksTitle: "আবেদনের আগে কী যাচাই করবেন",
    viewRulesBtn: "সরকারি নিয়ম দেখুন",
    hideRulesBtn: "সরকারি নিয়ম লুকান",
    compareCondBtn: "প্রকল্পের শর্ত তুলনা করুন",
    askAiBtn: "সামঞ্জস্য সম্পর্কে AI-কে জিজ্ঞাসা করুন",
    disclaimer:
      "এই তথ্য কেবল সংরক্ষিত সরকারি প্রকল্পের রেকর্ডের ওপর ভিত্তি করে দেওয়া হয়েছে। এটি কোনো আইনি বা নিশ্চিত যোগ্যতার গ্যারান্টি নয় — সংশ্লিষ্ট দপ্তরে যাচাই করুন।",
    noExclusionText: "ডেটাবেসে আলাদা ব্যতিক্রমী নিয়ম নেই। সরকারি পোর্টালে দেখুন।",
  },
};

function outcomeStyle(outcome: CompatibilityOutcome) {
  switch (outcome) {
    case "permitted":
      return {
        wrap: "border-emerald-500/40 bg-emerald-500/10",
        badge: "bg-[#059669] text-white",
        text: "text-[#065F46] dark:text-emerald-200",
        Icon: CheckCircle2,
      };
    case "conditional":
      return {
        wrap: "border-amber-500/40 bg-amber-500/10",
        badge: "bg-[#D97706] text-white",
        text: "text-amber-900 dark:text-amber-200",
        Icon: AlertTriangle,
      };
    case "restricted":
      return {
        wrap: "border-red-500/40 bg-red-500/10",
        badge: "bg-red-600 text-white",
        text: "text-red-900 dark:text-red-200",
        Icon: Ban,
      };
    default:
      return {
        wrap: "border-slate-400/40 bg-surface-muted",
        badge: "bg-[#102A43] text-white dark:bg-slate-600",
        text: "text-[#102A43] dark:text-slate-100",
        Icon: HelpCircle,
      };
  }
}

function FactorBadge({ status }: { status: "yes" | "no" | "caution" | "unknown" }) {
  if (status === "yes") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-[#047857] dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Permitted / Separate
      </span>
    );
  }
  if (status === "no") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:text-red-300">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Restriction Found
      </span>
    );
  }
  if (status === "caution") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Check Carefully
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface-muted px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Unverified
    </span>
  );
}

export function CompatibilityCheckerPanel({
  result,
  lang,
  onCompareConditions,
  onAskAiCompatibility,
}: CompatibilityCheckerPanelProps) {
  const tx = LABELS[lang] || LABELS.en;
  const [showRules, setShowRules] = useState(false);
  const st = outcomeStyle(result.outcome);
  const OutcomeIcon = st.Icon;

  return (
    <section
      id="compatibility-checker-panel"
      className="space-y-5 rounded-2xl border border-hairline bg-surface p-5 shadow-sm sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#2563EB] dark:text-blue-400">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            {tx.kicker}
          </span>
          <h2 className="mt-1 font-display text-xl font-extrabold text-[#102A43] dark:text-white">
            {tx.heading}
          </h2>
        </div>
      </div>

      {/* Outcome Banner Card */}
      <div className={`rounded-2xl border p-5 ${st.wrap}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${st.badge}`}>
            <OutcomeIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className={`text-sm font-extrabold tracking-wide ${st.text}`}>
              {result.outcome_title}
            </p>
            <div className="rounded-xl bg-surface/80 p-3.5 border border-hairline">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                {tx.simpleTitle}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                {result.simple_explanation}
              </p>
            </div>
            <p className="text-xs font-medium text-ink-secondary">
              {result.warning_banner}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons requested */}
      <div className="flex flex-wrap items-center gap-2.5 no-print">
        <button
          type="button"
          onClick={() => setShowRules((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#2563EB]/30 bg-blue-500/10 px-4 py-2.5 text-xs font-bold text-[#1D4ED8] hover:bg-blue-500/15 dark:text-blue-300 cursor-pointer"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          {showRules ? tx.hideRulesBtn : tx.viewRulesBtn}
        </button>
        <button
          type="button"
          onClick={onCompareConditions}
          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface-muted px-4 py-2.5 text-xs font-bold text-ink hover:border-[#2563EB]/40 cursor-pointer"
        >
          <Scale className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          {tx.compareCondBtn}
        </button>
        <button
          type="button"
          onClick={onAskAiCompatibility}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A43] px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#2563EB] dark:hover:bg-blue-700 cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
          {tx.askAiBtn}
        </button>
      </div>

      {/* Inline Official Rules Excerpts when toggled */}
      {showRules && (
        <div className="grid gap-4 md:grid-cols-2">
          {result.official_excerpts.map((ex) => (
            <div
              key={ex.slug}
              className="space-y-2.5 rounded-xl border border-[#2563EB]/25 bg-blue-500/5 p-4 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#102A43] dark:text-white">
                    {ex.short_label}: {ex.title}
                  </p>
                  <p className="text-[11px] text-ink-muted">Verified: {ex.checked_at}</p>
                </div>
                {(ex.source_url || ex.apply_url) && (
                  <a
                    href={ex.source_url || ex.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#2563EB] hover:underline dark:text-blue-300"
                  >
                    Portal
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
                  Official Exclusions
                </p>
                <p className="mt-0.5 leading-relaxed text-ink-secondary">
                  {ex.exclusions_excerpt || tx.noExclusionText}
                </p>
              </div>
              {ex.eligibility_excerpt && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
                    Eligibility Summary
                  </p>
                  <p className="mt-0.5 leading-relaxed text-ink-secondary line-clamp-4">
                    {ex.eligibility_excerpt}
                  </p>
                </div>
              )}
              {ex.important_instructions_excerpt && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
                    Important Instructions
                  </p>
                  <p className="mt-0.5 leading-relaxed text-ink-secondary">
                    {ex.important_instructions_excerpt}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Personalized Eligibility Per Scheme (when consented profile is active) */}
      {result.profile_used && (
        <div className="space-y-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#047857] dark:text-emerald-300">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            {tx.profileTitle}
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {result.schemes.map((s) => (
              <div
                key={s.slug}
                className="space-y-1.5 rounded-xl border border-hairline bg-surface p-3.5 text-xs"
              >
                <p className="font-bold text-[#102A43] dark:text-white">
                  {s.short_label}: {s.title}
                </p>
                <p
                  className={`font-semibold ${
                    s.individual_status === "eligible"
                      ? "text-[#059669]"
                      : s.individual_status === "ineligible"
                        ? "text-red-600 dark:text-red-400"
                        : "text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {s.individual_status === "eligible"
                    ? "Appears to satisfy recorded rules (confirm on portal)"
                    : s.individual_status === "ineligible"
                      ? "May not satisfy an individual eligibility rule"
                      : "Needs additional details / confirmation"}
                </p>
                {s.missing_conditions.length > 0 && (
                  <p className="text-[11px] text-ink-secondary">
                    Missing / verify: {s.missing_conditions.join(", ")}
                  </p>
                )}
                {s.rejection_reasons.length > 0 && (
                  <p className="text-[11px] text-red-700 dark:text-red-300">
                    Conflict: {s.rejection_reasons.join("; ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7-Point Compatibility Analysis */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
          {tx.factorsTitle}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {result.factors.map((f) => (
            <div
              key={f.id}
              className="flex flex-col gap-1.5 rounded-xl border border-hairline bg-surface-muted/40 p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-[#102A43] dark:text-white">{f.label}</p>
                <FactorBadge status={f.status} />
              </div>
              <p className="leading-relaxed text-ink-secondary">{f.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Additional checks before applying */}
      {result.additional_checks.length > 0 && (
        <div className="rounded-xl border border-hairline bg-surface-muted/40 p-4 text-xs">
          <h3 className="font-bold text-[#102A43] dark:text-white">{tx.checksTitle}</h3>
          <ul className="mt-2 space-y-1 text-ink-secondary">
            {result.additional_checks.map((chk, idx) => (
              <li key={idx}>• {chk}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="flex items-start gap-2 text-[11px] text-ink-muted">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{tx.disclaimer}</span>
      </p>
    </section>
  );
}
