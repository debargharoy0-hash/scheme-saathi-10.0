import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiFetch } from "../api";
import { hasExpectedScript } from "../audio";
import type { Lang, Scheme } from "../types";

export interface CardTranslationPatch {
  title?: string;
  summary?: string;
  benefit?: string;
  benefit_amount?: string;
  eligibility_summary?: string;
  state_or_ministry?: string;
  target_beneficiaries?: string;
}

// Shared client-side cache keyed by `${lang}:${slug}` so navigating across tabs never re-fetches
const clientCardCache = new Map<string, CardTranslationPatch>();
const failedSlugsSession = new Set<string>();
let lastAiUnavailable = false;

export function useSchemeCardTranslations(schemes: Scheme[], lang: Lang) {
  const [cacheVersion, setCacheVersion] = useState(0);
  const [translatingSlugs, setTranslatingSlugs] = useState<Set<string>>(new Set());
  const [translationError, setTranslationError] = useState("");
  const [aiUnavailable, setAiUnavailable] = useState(lastAiUnavailable);
  const requestIdRef = useRef(0);

  const missingSlugs = useMemo(() => {
    if (lang === "en") return [];
    const needed: string[] = [];
    for (const s of schemes) {
      if (s.is_translated && hasExpectedScript(s.display_title, lang)) continue;
      const key = `${lang}:${s.slug}`;
      if (clientCardCache.has(key)) continue;
      if (failedSlugsSession.has(key)) continue;
      needed.push(s.slug);
      if (needed.length >= 20) break;
    }
    return needed;
  }, [schemes, lang, cacheVersion]);

  const missingKey = missingSlugs.join("|");

  useEffect(() => {
    if (lang === "en") {
      setTranslatingSlugs(new Set());
      setTranslationError("");
      return;
    }
    if (missingSlugs.length === 0) {
      setTranslatingSlugs(new Set());
      return;
    }

    const reqId = ++requestIdRef.current;
    const batch = [...missingSlugs];
    setTranslatingSlugs(new Set(batch));

    apiFetch<{
      translations: Record<string, CardTranslationPatch>;
      ai_configured?: boolean;
      error?: string;
    }>("/api/schemes/translate-batch", {
      method: "POST",
      body: JSON.stringify({ slugs: batch, lang }),
    })
      .then((res) => {
        if (requestIdRef.current !== reqId) return;
        const map = res.translations || {};
        let updated = false;
        let missingCount = 0;
        for (const slug of batch) {
          const item = map[slug];
          const key = `${lang}:${slug}`;
          if (item?.title && hasExpectedScript(item.title, lang)) {
            clientCardCache.set(key, item);
            failedSlugsSession.delete(key);
            updated = true;
          } else {
            failedSlugsSession.add(key);
            missingCount += 1;
          }
        }
        if (res.ai_configured === false) {
          lastAiUnavailable = true;
          setAiUnavailable(true);
        } else if (res.ai_configured === true) {
          lastAiUnavailable = false;
          setAiUnavailable(false);
        }
        if (res.error) {
          setTranslationError(res.error);
        } else if (missingCount === 0) {
          setTranslationError("");
        }
        if (updated) setCacheVersion((v) => v + 1);
      })
      .catch((err) => {
        if (requestIdRef.current !== reqId) return;
        const msg = err instanceof Error ? err.message : "Live translation is currently unavailable.";
        if (/GEMINI_API_KEY/i.test(msg)) {
          lastAiUnavailable = true;
          setAiUnavailable(true);
        }
        setTranslationError(msg);
        for (const slug of batch) {
          failedSlugsSession.add(`${lang}:${slug}`);
        }
      })
      .finally(() => {
        if (requestIdRef.current === reqId) {
          setTranslatingSlugs(new Set());
        }
      });
  }, [lang, missingKey]);

  const getLocalizedScheme = useCallback(
    (s: Scheme): Scheme => {
      if (lang === "en") return s;
      if (s.is_translated && hasExpectedScript(s.display_title, lang)) return s;
      const cached = clientCardCache.get(`${lang}:${s.slug}`);
      if (!cached?.title || !hasExpectedScript(cached.title, lang)) return s;
      const hasValidSummary = Boolean(cached.summary && hasExpectedScript(cached.summary, lang));
      return {
        ...s,
        display_title: cached.title,
        display_summary: hasValidSummary ? (cached.summary as string) : s.display_summary,
        display_benefit:
          cached.benefit && hasExpectedScript(cached.benefit, lang)
            ? cached.benefit
            : s.display_benefit,
        display_benefit_amount: cached.benefit_amount || s.display_benefit_amount || s.benefit_amount,
        display_eligibility_summary:
          cached.eligibility_summary && hasExpectedScript(cached.eligibility_summary, lang)
            ? cached.eligibility_summary
            : s.display_eligibility_summary || s.eligibility_summary,
        display_ministry:
          cached.state_or_ministry && hasExpectedScript(cached.state_or_ministry, lang)
            ? cached.state_or_ministry
            : s.display_ministry || s.state_or_ministry || s.ministry,
        display_target_beneficiaries:
          cached.target_beneficiaries && hasExpectedScript(cached.target_beneficiaries, lang)
            ? cached.target_beneficiaries
            : s.display_target_beneficiaries,
        is_translated: true,
        translation_status: "translated",
        language: lang,
      };
    },
    [lang, cacheVersion]
  );

  const hasUntranslated = useMemo(() => {
    if (lang === "en") return false;
    return schemes.some((s) => {
      const loc = getLocalizedScheme(s);
      return !(loc.is_translated && hasExpectedScript(loc.display_title, lang));
    });
  }, [schemes, lang, getLocalizedScheme]);

  const isTranslating = useCallback(
    (slug: string) => translatingSlugs.has(slug),
    [translatingSlugs]
  );

  const retryTranslations = useCallback(() => {
    setTranslationError("");
    for (const slug of schemes.map((s) => s.slug)) {
      failedSlugsSession.delete(`${lang}:${slug}`);
    }
    setCacheVersion((v) => v + 1);
  }, [schemes, lang]);

  return {
    getLocalizedScheme,
    isTranslating,
    translatingAny: translatingSlugs.size > 0,
    hasUntranslated,
    translationError,
    aiUnavailable,
    retryTranslations,
  };
}
